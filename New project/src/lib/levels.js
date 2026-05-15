export const LEVELS = [
  { name: "Yeni Qonşu", min: 0, icon: "🌱" },
  { name: "Aktiv Alıcı", min: 500, icon: "🛒" },
  { name: "Təcrübəli Qonşu", min: 1000, icon: "🥉" },
  { name: "Sadiq Dost", min: 2000, icon: "🤝" },
  { name: "Qənaət Ustası", min: 3500, icon: "🥈" },
  { name: "Super Qonşu", min: 5000, icon: "🦸" },
  { name: "OBA Ulduzu", min: 7500, icon: "⭐" },
  { name: "Qızıl Tərəfdaş", min: 10000, icon: "🥇" },
  { name: "Platin Lider", min: 15000, icon: "💎" },
  { name: "OBA Əfsanəsi", min: 25000, icon: "👑" }
];

export const calculateLevel = (points) => {
  const normalizedPoints = points || 0;

  for (let index = LEVELS.length - 1; index >= 0; index -= 1) {
    if (normalizedPoints >= LEVELS[index].min) return LEVELS[index];
  }

  return LEVELS[0];
};

export const getNextLevel = (points) => {
  const normalizedPoints = points || 0;
  return LEVELS.find((level) => normalizedPoints < level.min) || null;
};
