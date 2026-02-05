import React, { useState, useCallback, useEffect, useRef } from 'react';
import { geminiService } from './services/geminiService';
import { GameStateResponse, Message, PlayerStats, MapNode, GameWorld } from './types';
import { generateSchoolMap, getDistance } from './utils/mapGenerator';
import { Button } from './components/Button';
import { GameHUD } from './components/GameHUD';
import { NarrativeLog } from './components/NarrativeLog';
import { MiniMap } from './components/MiniMap';
import { EnvironmentBackground } from './components/EnvironmentBackground';
import { INITIAL_STEALTH } from './constants';
import { Play, RotateCcw, DoorOpen, Skull, BookOpen, Key } from 'lucide-react';
import { LOCATION_IMAGES } from './utils/assets';

const BG_IMAGE = "https://images.unsplash.com/photo-1596627689916-2d17c7689975?q=80&w=2574&auto=format&fit=crop&sat=-100";

// BFS Pathfinding to get the next step towards target
const getNextStepTowards = (startId: string, targetId: string, graph: Record<string, string[]>): string | null => {
  if (startId === targetId) return null;
  
  const queue = [startId];
  const cameFrom: Record<string, string> = {};
  const visited = new Set([startId]);
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (current === targetId) {
      // Reconstruct path backwards to find the first step
      let curr = targetId;
      while (cameFrom[curr] !== startId) {
        curr = cameFrom[curr];
      }
      return curr;
    }

    const neighbors = graph[current] || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        cameFrom[neighbor] = current;
        queue.push(neighbor);
      }
    }
  }
  return null; // No path found
};

const App: React.FC = () => {
  const [view, setView] = useState<'MENU' | 'GAME' | 'END'>('MENU');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [world, setWorld] = useState<GameWorld | null>(null);
  
  // BYOK State
  const [apiKey, setApiKey] = useState('');
  const [isKeySet, setIsKeySet] = useState(false);
  const aiEnabled = isKeySet && geminiService.isInitialized();

  // Graph for pathfinding
  const adjacencyGraph = useRef<Record<string, string[]>>({});
  const worldRef = useRef<GameWorld | null>(null);
  const viewRef = useRef(view);
  const endPendingRef = useRef(false);
  const encounterRef = useRef<{ key: string | null; type: 'collision' | 'near' | null }>({ key: null, type: null });
  const playerMoveTickRef = useRef(false);
  const lastMoveTimeRef = useRef(0);
  const proximityBandRef = useRef<'far' | 'near' | 'caught'>('far');
  const lastNoiseRef = useRef<{ nodeId: string | null; expiresAt: number }>({ nodeId: null, expiresAt: 0 });
  const safeCooldownUntilRef = useRef(0);
  const safeBufferRef = useRef<Set<string>>(new Set());
  const lastTileHintRef = useRef<string | null>(null);
  const lastKeyHintRef = useRef<string | null>(null);
  const dylanNextMoveAtRef = useRef(0);
  const dylanStateRef = useRef<{
    mode: 'patrol' | 'alert' | 'hunt';
    huntUntil: number;
    alertUntil: number;
    lastKnownPlayerId: string | null;
  }>({ mode: 'patrol', huntUntil: 0, alertUntil: 0, lastKnownPlayerId: null });
  
  // We keep track of the game state for UI, but movement updates local variables immediately
  const [gameState, setGameState] = useState<GameStateResponse>({
    narrative: "The school is silent...",
    dylan_proximity: 0,
    game_status: 'PLAYING',
    suggested_actions: [],
    inventory_update: null
  });
  
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    inventory: [],
    stealth: INITIAL_STEALTH,
    turnCount: 0,
    isHidden: false
  });

  const [objectiveText, setObjectiveText] = useState('Find the Iron Gate Key.');
  const [fogOfWarEnabled, setFogOfWarEnabled] = useState(false);

  const [endResult, setEndResult] = useState<'WIN' | 'LOSE'>('LOSE');

  // Prevent scrolling
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  // Optional: restore BYOK key from localStorage if present
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('GEMINI_API_KEY');
      if (storedKey) {
        geminiService.initialize(storedKey.trim());
        setApiKey(storedKey.trim());
        setIsKeySet(true);
      }
    } catch {
      // Ignore storage/initialization failures to keep gameplay unblocked
    }
  }, []);

  useEffect(() => {
    worldRef.current = world;
  }, [world]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const emitNoise = useCallback((nodeId: string, durationMs: number) => {
    lastNoiseRef.current = { nodeId, expiresAt: Date.now() + durationMs };
  }, []);

  const resolveDylanMove = (currentWorld: GameWorld): GameWorld => {
    const now = Date.now();
    const dylanId = currentWorld.dylanLocationId;
    const playerId = currentWorld.playerLocationId;
    const playerNode = currentWorld.nodes.find(n => n.id === playerId);
    const dylanNode = currentWorld.nodes.find(n => n.id === dylanId);
    if (!playerNode || !dylanNode) return currentWorld;
    const dist = getDistance(playerNode, dylanNode);
    const playerHidden = playerNode.type === 'hide' || playerNode.type === 'safe';
    const playerInSafe = playerNode.type === 'safe';

    const dylanState = dylanStateRef.current;
    if (dylanState.mode === 'hunt' && now > dylanState.huntUntil) {
      dylanState.mode = 'alert';
      dylanState.alertUntil = now + 5000;
    }
    if (dylanState.mode === 'alert' && now > dylanState.alertUntil) {
      dylanState.mode = 'patrol';
      dylanState.lastKnownPlayerId = null;
    }

    if (playerInSafe) {
      dylanState.mode = 'patrol';
      dylanState.lastKnownPlayerId = null;
      safeCooldownUntilRef.current = Math.max(safeCooldownUntilRef.current, now + 5000);
    } else if (!playerHidden) {
      if (dist <= 2) {
        dylanState.mode = 'hunt';
        dylanState.huntUntil = now + 8000;
        dylanState.lastKnownPlayerId = playerId;
      } else if (dist <= 5 && dylanState.mode !== 'hunt') {
        dylanState.mode = 'alert';
        dylanState.alertUntil = now + 6000;
        dylanState.lastKnownPlayerId = playerId;
      }
    }

    const noise = lastNoiseRef.current;
    if (!playerInSafe && noise.nodeId && noise.expiresAt > now && dylanState.mode !== 'hunt') {
      dylanState.mode = 'alert';
      dylanState.alertUntil = Math.max(dylanState.alertUntil, now + 5000);
    }

    const modeDelay = dylanState.mode === 'patrol' ? 800 : dylanState.mode === 'alert' ? 600 : 400;
    if (now < dylanNextMoveAtRef.current) return currentWorld;
    dylanNextMoveAtRef.current = now + modeDelay;

    // 5% Chance to stand still/listen
    if (Math.random() < 0.05) return currentWorld;

    let targetId: string | null = null;
    if (dylanState.mode === 'hunt') {
      targetId = playerId;
    } else if (dylanState.mode === 'alert') {
      if (noise.nodeId && noise.expiresAt > now) {
        targetId = noise.nodeId;
      } else if (dylanState.lastKnownPlayerId) {
        targetId = dylanState.lastKnownPlayerId;
      }
    }

    // Smart Pathfinding: Find next step towards target
    let nextStepId = targetId ? getNextStepTowards(dylanId, targetId, adjacencyGraph.current) : null;

    // --- SAFE ZONE LOGIC ---
    // Dylan cannot enter Safe Zones
    if (nextStepId) {
      const nextNode = currentWorld.nodes.find(n => n.id === nextStepId);
      if (nextNode && nextNode.type === 'safe') {
        // Path blocked by safe zone forcefield. Dylan waits or patrols.
        nextStepId = null;
      }
      if (nextStepId && now < safeCooldownUntilRef.current && safeBufferRef.current.has(nextStepId)) {
        nextStepId = null;
      }
    }

    if (nextStepId) {
      return { ...currentWorld, dylanLocationId: nextStepId };
    }

    // Fallback: Wander randomly to non-safe nodes
    const neighbors = adjacencyGraph.current[dylanId] || [];
    const validNeighbors = neighbors.filter(nid => {
      const n = currentWorld.nodes.find(node => node.id === nid);
      const blockedBySafeCooldown = now < safeCooldownUntilRef.current && safeBufferRef.current.has(nid);
      return n && n.type !== 'safe' && !blockedBySafeCooldown;
    });

    if (validNeighbors.length > 0) {
      const random = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
      return { ...currentWorld, dylanLocationId: random };
    }

    return currentWorld;
  };

  const getProximityBand = (distance: number) => {
    if (distance === 0) return 'caught';
    if (distance === 1) return 'near';
    return 'far';
  };

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      try {
        geminiService.initialize(apiKey.trim());
        setIsKeySet(true);
        localStorage.setItem('GEMINI_API_KEY', apiKey.trim());
      } catch (err) {
        setIsKeySet(false);
      }
    }
  };

  const startGame = useCallback(async () => {
    setLoading(true);
    setView('GAME');
    setMessages([]);
    setPlayerStats({ inventory: [], stealth: INITIAL_STEALTH, turnCount: 0, isHidden: false });
    setObjectiveText('Find the Iron Gate Key.');
    endPendingRef.current = false;
    encounterRef.current = { key: null, type: null };
    lastNoiseRef.current = { nodeId: null, expiresAt: 0 };
    safeCooldownUntilRef.current = 0;
    lastTileHintRef.current = null;
    lastKeyHintRef.current = null;
    dylanNextMoveAtRef.current = 0;
    dylanStateRef.current = { mode: 'patrol', huntUntil: 0, alertUntil: 0, lastKnownPlayerId: null };
    
    const newWorld = generateSchoolMap();
    setWorld(newWorld);
    
    if (aiEnabled) {
      try {
        geminiService.startNewGame();
      } catch (e) {
        console.error("Failed to start game session:", e);
      }
    }

    const startNode = newWorld.nodes.find(n => n.id === newWorld.playerLocationId)!;
    
    // Initial Context
    const context = `
      Game Started. Map: Realistic School Campus.
      Player Start: ${startNode.name}.
      Dylan Start: Auditorium.
      Objective: Find Iron Gate Key.
    `;

    if (aiEnabled) {
      try {
        // We do one initial AI call to set the mood
        const initialResponse = await geminiService.sendAction("I stand in the rain...", context);
        setGameState(initialResponse);
        setMessages([{ role: 'model', text: initialResponse.narrative }]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [aiEnabled]);

  // --------------------------------------------------------------------------
  // GRAPH BUILDER
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!world) return;
    
    const graph: Record<string, string[]> = {};
    const nodeMap: Record<string, MapNode> = {};
    
    // Map coords to nodes for O(1) adjacency lookup
    world.nodes.forEach(n => { nodeMap[`${n.x},${n.y}`] = n; });
    
    world.nodes.forEach(node => {
        const neighbors: string[] = [];
        // Check 4 directions
        [[0,1], [0,-1], [1,0], [-1,0]].forEach(([dx, dy]) => {
            const key = `${node.x + dx},${node.y + dy}`;
            if (nodeMap[key]) {
                neighbors.push(nodeMap[key].id);
            }
        });
        graph[node.id] = neighbors;
    });
    
    adjacencyGraph.current = graph;
    const safeNodes = world.nodes.filter(n => n.type === 'safe').map(n => n.id);
    const safeBuffer = new Set<string>(safeNodes);
    safeNodes.forEach(id => {
      const neighbors = graph[id] || [];
      neighbors.forEach(nid => safeBuffer.add(nid));
    });
    safeBufferRef.current = safeBuffer;
  }, [world?.nodes]); // Only rebuild if nodes array changes (new game)

  // --------------------------------------------------------------------------
  // GAME LOOP: DYLAN AI (Smart Pathfinding)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (view !== 'GAME') return;

    const tickRate = 400; // EXTREME SPEED
    const intervalId = setInterval(() => {
      setWorld(currentWorld => {
        if (!currentWorld) return null;

        if (playerMoveTickRef.current) {
          playerMoveTickRef.current = false;
          return currentWorld;
        }

        return resolveDylanMove(currentWorld);
      });
    }, tickRate);

    return () => clearInterval(intervalId);
  }, [view]);


  // --------------------------------------------------------------------------
  // WORLD EVENT MONITOR (Collisions, Proximity, Game Over)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!world || view !== 'GAME') return;

    const playerNode = world.nodes.find(n => n.id === world.playerLocationId);
    const dylanNode = world.nodes.find(n => n.id === world.dylanLocationId);
    
    if (!playerNode || !dylanNode) return;

    const dist = getDistance(playerNode, dylanNode);
    const isHidden = playerNode.type === 'hide';
    const isSafe = playerNode.type === 'safe';
    if (isSafe) {
      dylanStateRef.current.mode = 'patrol';
      dylanStateRef.current.lastKnownPlayerId = null;
    }
    const proximityBand = getProximityBand(dist);

    // 1. Update Player Hidden State
    setPlayerStats(prev => (prev.isHidden === (isHidden || isSafe) ? prev : { ...prev, isHidden: isHidden || isSafe }));

    // 2. Update Proximity HUD
    const prox = Math.max(0, 100 - (dist * 10));
    setGameState(prev => ({ ...prev, dylan_proximity: prox }));

    const encounterKey = `${world.playerLocationId}|${world.dylanLocationId}`;
    if (dist > 1) {
      encounterRef.current = { key: null, type: null };
    }

    if (endPendingRef.current) return;

    const bandChanged = proximityBandRef.current !== proximityBand;
    if (bandChanged) {
      proximityBandRef.current = proximityBand;
    }

    // 3. Collision / Encounter Logic
    if (dist === 0) {
        if (encounterRef.current.type === 'collision' && encounterRef.current.key === encounterKey) return;
        encounterRef.current = { key: encounterKey, type: 'collision' };
        if (isSafe) {
            // Should theoretically be impossible due to movement logic, but handled for safety
            setMessages(prev => [...prev, { role: 'model', text: "He stares at you from the doorway, unable to enter." }]);
        } else if (isHidden) {
            // Hiding Logic: Chance to survive
            if (Math.random() > 0.7) { 
                // CAUGHT in locker (30% chance per tick he is on tile)
                endPendingRef.current = true;
                setEndResult('LOSE');
                setMessages(prev => [...prev, { role: 'model', text: "METAL SCREECHES. He found you inside." }]);
                setTimeout(() => setView('END'), 1500);
            } else {
                // SURVIVED (for this tick)
                // Debounce message: only show if last message wasn't this one
                setMessages(prev => {
                   const last = prev[prev.length - 1];
                   if (last && last.text.includes("breathing")) return prev;
                   return [...prev, { role: 'model', text: "You hear heavy breathing right against the door..." }];
                });
            }
        } else {
            // CAUGHT in open
            endPendingRef.current = true;
            setEndResult('LOSE');
            setMessages(prev => [...prev, { role: 'model', text: "A cold hand grabs your shoulder..." }]);
            setTimeout(() => setView('END'), 1500);
        }
    } else if (dist === 1) {
        if (encounterRef.current.type === 'near' && encounterRef.current.key === encounterKey) return;
        if (!bandChanged) return;
        encounterRef.current = { key: encounterKey, type: 'near' };
        // Near miss warning (optional flavor)
         setMessages(prev => {
             const last = prev[prev.length - 1];
             if (last && (last.text.includes("close") || last.text.includes("breathing"))) return prev;
             if (Math.random() > 0.7) return [...prev, { role: 'model', text: "Footsteps... very close." }];
             return prev;
         });
    }

  }, [world, view]); // Runs whenever world updates (Player move OR Dylan move)


  // --------------------------------------------------------------------------
  // PLAYER ACTIONS
  // --------------------------------------------------------------------------

  const handlePlayerMove = useCallback((targetNode: MapNode) => {
    if (!world || view !== 'GAME') return;

    const now = Date.now();
    if (now - lastMoveTimeRef.current < 180) return;
    lastMoveTimeRef.current = now;

    emitNoise(targetNode.id, 3000);

    // Move Player
    playerMoveTickRef.current = true;
    setWorld(prev => resolveDylanMove({ ...prev!, playerLocationId: targetNode.id }));
    setPlayerStats(prev => ({ ...prev, turnCount: prev.turnCount + 1 }));

    // Interaction Checks (Keys, Exits)
    if (!endPendingRef.current && targetNode.type === 'exit' && playerStats.inventory.includes('Iron Gate Key')) {
        endPendingRef.current = true;
        setEndResult('WIN');
        setMessages(prev => [...prev, { role: 'model', text: "The rusted gate groans open. You run into the night." }]);
        setTimeout(() => setView('END'), 1500);
    }

    if (targetNode.id === world.exitKeyLocationId && !playerStats.inventory.includes('Iron Gate Key')) {
        setPlayerStats(prev => ({ ...prev, inventory: [...prev.inventory, 'Iron Gate Key'] }));
        setMessages(prev => [...prev, { role: 'model', text: "You found the IRON GATE KEY." }]);
        setObjectiveText('Reach the Old Basement Entrance.');
    }

    if (lastTileHintRef.current !== targetNode.id) {
      if (targetNode.type === 'safe') {
        setMessages(prev => [...prev, { role: 'model', text: "Safe Room. Your presence fades from his senses." }]);
      } else if (targetNode.type === 'hide') {
        setMessages(prev => [...prev, { role: 'model', text: "A hiding spot. You can hold your breath here." }]);
      } else if (targetNode.type === 'exit' && !playerStats.inventory.includes('Iron Gate Key')) {
        setMessages(prev => [...prev, { role: 'model', text: "The gate is locked. Find the key." }]);
        if (objectiveText !== 'Find the Iron Gate Key.') {
          setObjectiveText('Find the Iron Gate Key.');
        }
      } else if (targetNode.type === 'office' && (targetNode.name.includes('Principal') || targetNode.name.includes('Faculty'))) {
        setMessages(prev => [...prev, { role: 'model', text: "Administrative records live here. Important items are often kept close." }]);
      } else if (targetNode.type === 'library' && targetNode.name.includes('Rare Books')) {
        setMessages(prev => [...prev, { role: 'model', text: "A locked cabinet. The air smells of iron." }]);
      } else if (targetNode.type === 'library' && targetNode.name.includes('Archive')) {
        setMessages(prev => [...prev, { role: 'model', text: "Old ledgers, rusted clips... something metallic nearby." }]);
      } else if (targetNode.type === 'library' && targetNode.name.includes('Whispering')) {
        setMessages(prev => [...prev, { role: 'model', text: "A hush. The shelves hide more than books." }]);
      }
      lastTileHintRef.current = targetNode.id;
    }

    // AI Narrative Trigger (Debounced by logic, only on significant moves)
    const isRoom = targetNode.type === 'room' || targetNode.type === 'office' || targetNode.type === 'hide' || targetNode.type === 'library' || targetNode.type === 'safe';
    if (isRoom) {
         // Snapshot current Dylan pos for context
         const dylanNode = world.nodes.find(n => n.id === world.dylanLocationId)!;
         triggerAiContext(targetNode, dylanNode.id, getDistance(targetNode, dylanNode), targetNode.type === 'hide' || targetNode.type === 'safe');
    }

  }, [world, playerStats, view, objectiveText]);

  useEffect(() => {
    if (!world || view !== 'GAME') return;
    const playerNode = world.nodes.find(n => n.id === world.playerLocationId);
    const keyNode = world.nodes.find(n => n.id === world.exitKeyLocationId);
    if (!playerNode || !keyNode) return;
    if (playerStats.inventory.includes('Iron Gate Key')) return;
    const distToKey = getDistance(playerNode, keyNode);
    if (lastKeyHintRef.current === playerNode.id) return;
    if (distToKey <= 2) {
      setMessages(prev => [...prev, { role: 'model', text: "The key must be close. A faint metallic clink echoes." }]);
      lastKeyHintRef.current = playerNode.id;
    } else if (distToKey <= 4 && Math.random() > 0.4) {
      setMessages(prev => [...prev, { role: 'model', text: "You notice a faint metallic clink nearby." }]);
      lastKeyHintRef.current = playerNode.id;
    }
  }, [world, view, playerStats.inventory]);

  // AI Context Trigger (Non-blocking)
  const triggerAiContext = async (playerNode: MapNode, dylanId: string, dist: number, hidden: boolean) => {
     if (loading) return; 
     if (!aiEnabled) return;

      const currentWorld = world;
      if (!currentWorld) return;

      const snapshotPlayerId = playerNode.id;
      const snapshotDylanId = dylanId;
      const snapshotHidden = hidden;
      
      const dylanNode = currentWorld.nodes.find(n => n.id === dylanId);
      const context = `
        Player moved to: ${playerNode.name} (${playerNode.type}).
        Is Hidden: ${hidden}.
        Dylan Location: ${dylanNode?.name}.
        Distance: ${dist}.
        Key Found: ${playerStats.inventory.includes('Iron Gate Key')}.
      `;
     
      try {
        const action = hidden ? "Hide inside" : `Look around ${playerNode.name}`;
        const response = await geminiService.sendAction(action, context);
        const latestWorld = worldRef.current;
        if (!latestWorld || viewRef.current !== 'GAME') return;
        if (latestWorld.playerLocationId !== snapshotPlayerId || latestWorld.dylanLocationId !== snapshotDylanId) return;
        const latestPlayerNode = latestWorld.nodes.find(n => n.id === latestWorld.playerLocationId);
        const latestHidden = latestPlayerNode ? (latestPlayerNode.type === 'hide' || latestPlayerNode.type === 'safe') : false;
        if (latestHidden !== snapshotHidden) return;
        setMessages(prev => [...prev, { role: 'model', text: response.narrative }]);
      } catch(e) {
        console.error("AI Background update failed", e);
      }
  };

  // Manual Actions (Search/Listen) - These ARE blocking
  const handleManualAction = async (actionText: string) => {
     if (!world) return;
     setLoading(true);
     setMessages(prev => [...prev, { role: 'user', text: actionText }]);

     if (!aiEnabled) {
       setLoading(false);
       return;
     }

     const playerNode = world.nodes.find(n => n.id === world.playerLocationId)!;
     const dylanNode = world.nodes.find(n => n.id === world.dylanLocationId)!;
     const dist = getDistance(playerNode, dylanNode);
     const snapshotPlayerId = playerNode.id;
     const snapshotDylanId = dylanNode.id;
     const snapshotHidden = playerStats.isHidden;

     const context = `
       Action: ${actionText}.
       Location: ${playerNode.name}.
       Is Hidden: ${playerStats.isHidden}.
       Dylan: ${dylanNode.name} (Dist: ${dist}).
     `;

     try {
        const response = await geminiService.sendAction(actionText, context);
        const latestWorld = worldRef.current;
        if (!latestWorld || viewRef.current !== 'GAME') return;
        if (latestWorld.playerLocationId !== snapshotPlayerId || latestWorld.dylanLocationId !== snapshotDylanId) return;
        const latestPlayerNode = latestWorld.nodes.find(n => n.id === latestWorld.playerLocationId);
        const latestHidden = latestPlayerNode ? (latestPlayerNode.type === 'hide' || latestPlayerNode.type === 'safe') : false;
        if (latestHidden !== snapshotHidden) return;

        setGameState(response);
        setMessages(prev => [...prev, { role: 'model', text: response.narrative }]);
        
        if (response.inventory_update) {
             setPlayerStats(prev => ({ 
                 ...prev, 
                 inventory: prev.inventory.includes(response.inventory_update!) ? prev.inventory : [...prev.inventory, response.inventory_update!] 
             }));
        }
      } finally {
        setLoading(false);
      }
  };

  // Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (view !== 'GAME' || !world) return;

      let dx = 0; let dy = 0;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': dy = 1; break;
        case 'ArrowLeft': case 'a': case 'A': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': dx = 1; break;
        default: return;
      }

      const playerNode = world.nodes.find(n => n.id === world.playerLocationId);
      if (!playerNode) return;

      const targetX = playerNode.x + dx;
      const targetY = playerNode.y + dy;
      const targetNode = world.nodes.find(n => n.x === targetX && n.y === targetY);
      
      if (targetNode) {
        handlePlayerMove(targetNode);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, world, handlePlayerMove]);

  const currentPlayerNode = world?.nodes.find(n => n.id === world?.playerLocationId);

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  const renderMenu = () => (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-4 relative overflow-hidden bg-[#0c0a09]">
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center opacity-30 grayscale sepia"
        style={{ backgroundImage: `url(${BG_IMAGE})` }}
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#0c0a09] via-transparent to-[#0c0a09] opacity-90" />

      <div className="z-10 text-center space-y-12 animate-fade-in max-w-2xl w-full">
         <h1 className="text-8xl md:text-9xl font-horror text-[#a8a29e] tracking-widest drop-shadow-2xl">
             DETENTION
         </h1>
         <div className="border border-[#44403c] bg-[#1c1917]/80 p-8 backdrop-blur-sm shadow-2xl">
            
            <div className="animate-fade-in">
              <p className="text-[#d6d3d1] font-serif italic mb-8 text-lg">
                "The rain never stops. Neither does he."
              </p>
              <Button onClick={startGame} variant="primary" fullWidth className="text-xl py-4 flex justify-center gap-3">
                <Play size={24} /> ENTER CAMPUS
              </Button>
              <div className="mt-8 border-t border-[#44403c] pt-6">
                <div className="mb-4 flex flex-col items-center gap-2">
                  <Key className="text-[#a8a29e]" size={24} />
                  <h3 className="text-sm font-horror text-[#e7e5e4]">OPTIONAL AI FLAVOR</h3>
                  <p className="text-[#a8a29e] text-xs font-serif max-w-md text-center">
                    Add a Gemini API key to enable extra narrative. The game works without it.
                  </p>
                </div>
                <form onSubmit={handleKeySubmit} className="flex flex-col gap-3">
                  <input 
                    type="password" 
                    value={apiKey} 
                    onChange={(e) => setApiKey(e.target.value)} 
                    placeholder="Optional Gemini API Key"
                    className="w-full bg-[#0c0a09] border border-[#44403c] p-3 text-center text-[#e7e5e4] focus:border-[#d6d3d1] outline-none font-mono"
                  />
                  <Button type="submit" variant="secondary" fullWidth className="flex justify-center gap-2 text-xs">
                    ENABLE AI
                  </Button>
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[#57534e] text-xs hover:text-[#a8a29e] underline mt-1"
                  >
                    Get a key (optional)
                  </a>
                </form>
              </div>
            </div>
          </div>
      </div>
    </div>
  );

  const renderGame = () => {
    if (!world || !currentPlayerNode) return <div className="h-screen flex items-center justify-center text-[#a8a29e] font-horror animate-pulse">Constructing Nightmare...</div>;

    return (
      <div className="h-screen w-screen flex flex-col bg-[#0c0a09] text-[#a8a29e] overflow-hidden relative">
         
         {/* LAYER 1: The "Real" Environment Background */}
         <div className="absolute inset-0 z-0">
              <EnvironmentBackground 
                 locationType={currentPlayerNode.type} 
                 locationName={currentPlayerNode.name}
              />
         </div>

         {/* LAYER 2: UI Header */}
          <header className="h-14 border-b border-[#292524]/50 flex justify-between items-center px-6 shrink-0 z-30 bg-[#1c1917]/60 backdrop-blur-md">
             <h2 className="font-horror text-xl tracking-widest text-[#d6d3d1] drop-shadow-md">DETENTION <span className="text-[#a8a29e] text-sm font-serif ml-2">// {currentPlayerNode.name}</span></h2>
             <div className="flex items-center gap-6">
                <span className="font-mono text-xs text-[#a8a29e] bg-black/40 px-2 py-1 rounded">TURN: {playerStats.turnCount}</span>
                <span className="font-mono text-[10px] text-[#a8a29e] bg-black/40 px-2 py-1 rounded">WASD/ARROWS • CLICK TO MOVE</span>
                <button
                  className="font-mono text-[10px] text-[#a8a29e] bg-black/40 px-2 py-1 rounded border border-[#44403c]/70"
                  onClick={() => setFogOfWarEnabled(prev => !prev)}
                >
                  FOG: {fogOfWarEnabled ? 'ON' : 'OFF'}
                </button>
                <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => setView('MENU')}>ABANDON</Button>
             </div>
          </header>
  
         <main className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-20">
            
            {/* Left: Interactive AR Map Area (Transparent) */}
            <div className="flex-1 md:flex-[2] flex flex-col relative overflow-hidden group">
               {/* Instructions Overlay */}
               <div className="absolute top-4 right-4 z-30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-black/50 backdrop-blur text-[#a8a29e] text-[10px] px-2 py-1 rounded border border-[#44403c]/50">WASD to Walk</div>
               </div>

               <div className="absolute inset-0 z-10">
                  <MiniMap 
                    nodes={world.nodes}
                    width={world.width}
                    height={world.height}
                    playerLocationId={world.playerLocationId}
                    dylanLocationId={world.dylanLocationId}
                    proximityBand={proximityBandRef.current}
                    fogOfWarEnabled={fogOfWarEnabled}
                    onMove={handlePlayerMove}
                    disabled={false}
                  />
               </div>
            </div>
  
            {/* Right: Narrative HUD (Glassmorphism) */}
            <div className="flex-1 md:flex-[0.8] flex flex-col bg-[#1c1917]/80 backdrop-blur-md min-w-[320px] max-w-[450px] border-l border-[#292524]/50 z-20 shadow-2xl">
               <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
                  <GameHUD locationName={currentPlayerNode.name} proximity={gameState.dylan_proximity} stats={playerStats} objective={objectiveText} />
                 <NarrativeLog history={messages} isTyping={loading} />
               </div>
               
               {/* Controls */}
               <div className="p-4 bg-[#0c0a09]/90 border-t border-[#292524] shrink-0">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                      <Button variant="secondary" disabled={loading} onClick={() => handleManualAction("Investigate Area")} className="text-xs py-3 flex items-center justify-center gap-2">
                        <BookOpen size={14}/> SEARCH
                      </Button>
                      <Button variant="secondary" disabled={loading} onClick={() => handleManualAction("Listen Carefully")} className="text-xs py-3">
                        LISTEN
                      </Button>
                  </div>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const input = (e.currentTarget.elements.namedItem('customAction') as HTMLInputElement);
                    if(input.value.trim()) { handleManualAction(input.value); input.value = ''; }
                  }} className="flex gap-2">
                    <input name="customAction" type="text" disabled={loading} placeholder="Type action..." className="flex-1 bg-[#1c1917]/50 border border-[#44403c] px-3 py-2 font-serif text-[#e7e5e4] focus:border-[#a8a29e] outline-none text-sm placeholder-stone-600" />
                    <Button type="submit" variant="primary" disabled={loading} className="!py-2 text-xs">DO</Button>
                  </form>
               </div>
            </div>
         </main>
      </div>
    );
  };

  const renderEnd = () => (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-6 text-center bg-[#0c0a09] relative overflow-hidden">
       {/* Background for End Screen based on Result */}
       <div className={`absolute inset-0 bg-cover bg-center opacity-40 ${endResult === 'WIN' ? 'grayscale-0' : 'grayscale'}`}
            style={{ backgroundImage: endResult === 'WIN' ? `url(${LOCATION_IMAGES.exit})` : `url(${BG_IMAGE})` }} />
            
       <div className="z-10 animate-fade-in space-y-8 max-w-lg border-y-2 border-[#991b1b] py-12 bg-[#0c0a09]/90 backdrop-blur shadow-2xl">
         {endResult === 'WIN' ? (
           <>
              <DoorOpen size={64} className="text-[#a8a29e] mx-auto" />
              <h2 className="text-5xl font-horror text-[#e7e5e4]">FREEDOM</h2>
              <p className="font-serif text-[#a8a29e] italic px-8">
                The iron gate slams shut behind you. The rain feels clean. You don't look back.
              </p>
           </>
         ) : (
           <>
              <Skull size={64} className="text-[#991b1b] mx-auto animate-pulse" />
              <h2 className="text-5xl font-horror text-[#991b1b]">CAUGHT</h2>
              <p className="font-serif text-[#a8a29e] italic px-8">
                A hand grabs your shoulder. "Detention is forever," he whispers.
              </p>
           </>
         )}
         <div className="pt-8">
            <Button onClick={startGame} variant="ghost" className="border border-[#44403c]"><RotateCcw size={16} className="mr-2 inline"/> TRY AGAIN</Button>
         </div>
       </div>
    </div>
  );

  return (
    <div className="bg-[#0c0a09] min-h-screen text-[#d6d3d1] font-serif selection:bg-[#991b1b] selection:text-white">
      {view === 'MENU' && renderMenu()}
      {view === 'GAME' && renderGame()}
      {view === 'END' && renderEnd()}
    </div>
  );
};

export default App;
