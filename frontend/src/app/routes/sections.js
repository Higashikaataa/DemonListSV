const leaderboard = '/leaderboard';
const creations = '/creaciones';
const activities = '/actividades';

export const routes = {
    list: { path: '/' },
    leaderboard: { path: leaderboard },
    players: { path: `${leaderboard}/jugadores` },
    futureLevels: { path: `${leaderboard}/futuros-niveles` },
    hardestRuns: { path: `${leaderboard}/hardest-runs` },
    creations: { path: creations },
    activeCollabs: { path: `${creations}/collabs-activos` },
    completedLevels: { path: `${creations}/niveles-realizados` },
    creators: { path: `${creations}/creadores` },
    hallOfFame: { path: '/salon-de-la-fama' },
    activities: { path: activities },
    levelPacks: { path: `${activities}/paquetes-de-niveles` },
    roulette: { path: `${activities}/ruleta` },
};
