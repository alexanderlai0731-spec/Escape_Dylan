export const LOCATION_IMAGES: Record<string, string> = {
  hall: "https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2574&auto=format&fit=crop", // Dark Corridors
  room: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=2664&auto=format&fit=crop", // Classroom
  gym: "https://images.unsplash.com/photo-1517482813589-98aa01944da7?q=80&w=2670&auto=format&fit=crop", // Dark Gym
  cafeteria: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=2574&auto=format&fit=crop", // Dark Kitchen/Mess
  library: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=2670&auto=format&fit=crop", // Books
  office: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2670&auto=format&fit=crop", // Office
  start: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=2576&auto=format&fit=crop", // Rain/Gate
  exit: "https://images.unsplash.com/photo-1504198266287-165943f292d2?q=80&w=2574&auto=format&fit=crop", // Light at end
  shrine: "https://images.unsplash.com/photo-1596627689916-2d17c7689975?q=80&w=2574&auto=format&fit=crop", // Spooky altar feel
  hide: "https://images.unsplash.com/photo-1533630737920-53c896940a04?q=80&w=2574&auto=format&fit=crop", // Inside metal locker texture
  safe: "https://images.unsplash.com/photo-1628151016024-e69e84605e54?q=80&w=2670&auto=format&fit=crop", // Peaceful, candle lit or safe feeling
};

export const getBackgroundImage = (type: string, name: string) => {
  // Specific overrides based on name
  if (name.toLowerCase().includes('shrine') || name.toLowerCase().includes('incense')) return LOCATION_IMAGES['shrine'];
  if (name.toLowerCase().includes('garden') || name.toLowerCase().includes('courtyard')) return LOCATION_IMAGES['start'];
  
  return LOCATION_IMAGES[type] || LOCATION_IMAGES['hall'];
};