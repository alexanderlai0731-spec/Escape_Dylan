import { MapNode, GameWorld } from '../types';

export const generateSchoolMap = (): GameWorld => {
  const width = 64;
  const height = 48;
  const nodes: MapNode[] = [];
  
  const addNode = (x: number, y: number, type: MapNode['type'], name: string) => {
    // boundary check
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    if (!nodes.find(n => n.x === x && n.y === y)) {
      nodes.push({ id: `${x}-${y}`, x, y, type, name });
    }
  };

  // --- 1. MAIN ACADEMIC BUILDING (North) ---
  // Main Corridor (East-West)
  for (let x = 10; x <= 50; x++) {
      addNode(x, 10, 'hall', x === 30 ? 'Main Foyer' : 'Main Academic Corridor');
      // ADD LOCKERS (Hiding spots) occasionally along the hall
      if (x % 8 === 0 && x !== 30) {
          addNode(x, 9, 'hide', `Locker ${x}`); // North side lockers
      }
  }
  
  // Entrance Path
  addNode(30, 11, 'start', 'School Entrance Steps');
  addNode(30, 12, 'start', 'School Gates');
  // Northern Loop connector
  for (let y = 8; y <= 12; y++) {
      addNode(24, y, 'hall', 'North Service Hall');
      addNode(36, y, 'hall', 'North Service Hall');
  }
  for (let x = 24; x <= 36; x++) {
      addNode(x, 8, 'hall', 'North Service Hall');
  }

  // Classrooms (Top Row - North of Hall)
  const classesTop = ['History 1A', 'Math 1A', 'Math 1B', 'Literature A', 'Civics', 'English 1A', 'Storage 1F'];
  let cIdx = 0;
  for (let x = 12; x < 48; x+=5) {
      if (x >= 28 && x <= 32) continue; // Skip Foyer area
      // Check if spot taken by locker
      if (nodes.find(n => n.x === x && n.y === 9)) continue;
      
      addNode(x, 9, 'room', classesTop[cIdx++] || `Classroom ${x}`);
  }

  // Classrooms (Bottom Row - South of Hall)
  const classesBot = ['Geography', 'Math 2A', 'Math 2B', 'Physics Lecture', 'Social Studies', 'English 1B'];
  cIdx = 0;
  for (let x = 14; x < 46; x+=5) {
      if (x >= 28 && x <= 32) continue;
      addNode(x, 11, 'room', classesBot[cIdx++] || `Classroom ${x}-B`);
  }

  // --- 2. WEST WING (Admin & Library) ---
  // Vertical Corridor at x=10
  for (let y = 10; y <= 32; y++) {
      addNode(10, y, 'hall', 'West Wing Corridor');
      // Lockers
      if (y % 6 === 0 && y !== 10) {
        addNode(9, y, 'hide', `Staff Locker ${y}`);
      }
  }
  
  // Library (Large area attached to West Wing)
  // Attached at y=16
  addNode(9, 16, 'library', 'Library Entrance');
  addNode(8, 16, 'library', 'Circulation Desk');
  addNode(7, 16, 'library', 'Stacks (A-M)');
  addNode(6, 16, 'library', 'Stacks (N-Z)');
  addNode(8, 15, 'library', 'Reading Area');
  addNode(8, 17, 'library', 'Rare Books Section');
  addNode(7, 15, 'library', 'Archive Nook');
  addNode(7, 17, 'library', 'Whispering Alcove');

  // West Loop connector to courtyard
  addNode(12, 18, 'hall', 'West Courtyard Gate');
  addNode(13, 18, 'hall', 'West Courtyard Gate');
  addNode(14, 18, 'hall', 'West Courtyard Gate');
  addNode(14, 19, 'hall', 'West Courtyard Gate');
  addNode(14, 20, 'hall', 'West Courtyard Gate');

  // Admin Offices (Lower West Wing)
  addNode(9, 25, 'office', 'Faculty Room');
  addNode(9, 26, 'office', 'Principal\'s Office');
  addNode(9, 27, 'safe', 'Nurse\'s Station (Safe Zone)'); // SAFE ZONE 1
  addNode(9, 28, 'office', 'Student Counseling');

  // --- 3. EAST WING (Specialty Rooms) ---
  // Vertical Corridor at x=50
  for (let y = 10; y <= 32; y++) {
      addNode(50, y, 'hall', 'East Wing Corridor');
  }

  // Science Labs
  addNode(51, 14, 'room', 'Chemistry Lab');
  addNode(52, 14, 'room', 'Chemical Storage');
  addNode(51, 18, 'room', 'Biology Lab');
  addNode(52, 18, 'safe', 'Specimen Room (Safe Zone)'); // SAFE ZONE 2
  addNode(51, 22, 'room', 'Physics Lab');
  
  // Arts & Music
  addNode(51, 26, 'room', 'Art Studio');
  addNode(52, 26, 'room', 'Pottery Kiln');
  addNode(51, 30, 'room', 'Music Room');
  addNode(52, 30, 'room', 'Piano Storage');

  // East Loop connector to courtyard
  addNode(46, 18, 'hall', 'East Courtyard Gate');
  addNode(47, 18, 'hall', 'East Courtyard Gate');
  addNode(48, 18, 'hall', 'East Courtyard Gate');
  addNode(48, 19, 'hall', 'East Courtyard Gate');
  addNode(48, 20, 'hall', 'East Courtyard Gate');

  // --- 4. CENTRAL COURTYARD ---
  // Paths crossing the middle
  for (let y = 11; y <= 35; y++) {
      // Central vertical path
      addNode(30, y, 'hall', 'Central Courtyard Path');
  }
  // Cross path
  for (let x = 11; x < 50; x++) {
      if (x === 30) continue;
      addNode(x, 22, 'hall', 'Courtyard Cross Path');
  }
  // Features
  addNode(20, 16, 'hall', 'Old Banyan Tree');
  addNode(40, 28, 'hall', 'Stone Garden');
  addNode(26, 24, 'hall', 'Dry Fountain');
  addNode(34, 24, 'hall', 'Courtyard Shrine');

  // --- 5. SOUTH COMPLEX (Cafeteria & Dorms) ---
  
  // Walkway connecting West Wing bottom to Cafeteria
  for (let x = 5; x <= 10; x++) addNode(x, 32, 'hall', 'Covered Walkway West');
  
  // Cafeteria Building (South West)
  addNode(5, 32, 'cafeteria', 'Canteen Entrance');
  addNode(5, 33, 'cafeteria', 'Dining Hall');
  addNode(6, 33, 'cafeteria', 'Dining Hall');
  addNode(4, 33, 'cafeteria', 'Kitchen');
  addNode(4, 34, 'cafeteria', 'Pantry');
  addNode(3, 33, 'cafeteria', 'Cold Storage');
  addNode(6, 34, 'cafeteria', 'Service Pantry');
  addNode(7, 34, 'hall', 'Loading Alcove');

  // Walkway connecting East Wing bottom to Dorms
  for (let x = 50; x <= 55; x++) addNode(x, 32, 'hall', 'Covered Walkway East');

  // Dormitory Building (South East)
  for (let y = 32; y <= 42; y++) addNode(55, y, 'hall', 'Dormitory Hallway');
  // Dorm Rooms
  for (let y = 33; y < 42; y+=2) {
      addNode(54, y, 'room', 'Boys Dorm ' + Math.floor((y-30)/2));
      addNode(56, y, 'room', 'Girls Dorm ' + Math.floor((y-30)/2));
  }
  addNode(55, 43, 'safe', 'Warden Office (Safe Zone)'); // SAFE ZONE 3
  addNode(56, 43, 'room', 'Laundry Room');
  addNode(54, 42, 'room', 'Night Study');
  addNode(56, 41, 'room', 'Quiet Lounge');

  // --- 6. GYM / AUDITORIUM (Separate Building South-Center) ---
  // Connected via Central Path (x=30, y=35)
  addNode(30, 36, 'gym', 'Auditorium Foyer');
  for (let x = 26; x <= 34; x++) {
      for (let y = 37; y <= 44; y++) {
          if (x === 30 && y > 37 && y < 43) {
              addNode(x, y, 'gym', 'Center Aisle');
          } else if (y === 37 || y === 44 || x === 26 || x === 34) {
             // Walls/Outer
             addNode(x, y, 'gym', 'Auditorium Seating');
          } else {
             // Inside
             addNode(x, y, 'gym', 'Auditorium Seating');
          }
      }
  }
  // Stage
  addNode(30, 45, 'gym', 'Stage');
  addNode(29, 45, 'gym', 'Stage Left');
  addNode(31, 45, 'gym', 'Stage Right');
  addNode(30, 46, 'gym', 'Backstage');
  addNode(28, 46, 'gym', 'Prop Closet');
  addNode(32, 46, 'gym', 'Lighting Booth');

  // --- 7. THE FORBIDDEN AREA (The Old Building) ---
  // Accessible via a hidden path behind the East Wing (Top Right)
  addNode(51, 10, 'hall', 'Rusted Gate');
  // Winding path
  addNode(52, 10, 'hall', 'Overgrown Path');
  addNode(53, 10, 'hall', 'Overgrown Path');
  addNode(54, 10, 'hall', 'Overgrown Path');
  addNode(54, 9, 'hall', 'Overgrown Path');
  addNode(54, 8, 'hall', 'Overgrown Path');
  addNode(55, 8, 'hall', 'Overgrown Path');
  addNode(56, 8, 'hall', 'Overgrown Path');
  addNode(56, 7, 'hall', 'Overgrown Path');
  addNode(56, 6, 'hall', 'Overgrown Path');
  
  // The Old Shrine / Basement entrance
  addNode(57, 6, 'room', 'Abandoned Shrine');
  addNode(58, 6, 'room', 'Incense Room');
  addNode(58, 5, 'exit', 'Old Basement Entrance'); // EXIT
  addNode(57, 5, 'room', 'Crumbling Antechamber');
  addNode(56, 5, 'hall', 'Collapsed Hallway');

  // --- OBJECTIVES ---
  // Key Logic - random spot in offices or special rooms
  const keyNodes = nodes.filter(n => 
      n.name.includes('Principal') || 
      n.name.includes('Prep') || 
      n.name.includes('Rare Books')
  );
  const keyLocation = keyNodes.length > 0 
      ? keyNodes[Math.floor(Math.random() * keyNodes.length)] 
      : nodes[nodes.length - 1];
  
  // Dylan Spawn (Far away in Auditorium or Dorms)
  const dylanLocation = nodes.find(n => n.name.includes('Backstage')) || nodes.find(n => n.name.includes('Laundry')) || nodes[nodes.length-1];
  
  // Player Start
  const playerStart = nodes.find(n => n.name === 'School Gates') || nodes[0];

  return {
    nodes,
    width,
    height,
    playerLocationId: playerStart.id,
    dylanLocationId: dylanLocation.id,
    exitKeyLocationId: keyLocation.id
  };
};

export const getDistance = (nodeA: MapNode, nodeB: MapNode) => {
  return Math.abs(nodeA.x - nodeB.x) + Math.abs(nodeA.y - nodeB.y);
};
