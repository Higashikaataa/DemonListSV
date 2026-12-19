const menu = [
    { id: 'list' },
    {
        id: 'leaderboard',
        shape: 'inversa',
        items: ['players', 'futureLevels', 'hardestRuns'],
    },
    {
        id: 'creations',
        shape: 'doble',
        items: ['activeCollabs', 'completedLevels', 'creators'],
    },
    { id: 'hallOfFame' },
    { id: 'activities', shape: 'inversa', items: ['levelPacks', 'roulette'] },
];

export function getMenuSections(routes) {
    return menu.map(({ id, shape, items }) => ({
        id,
        shape,
        path: routes[id].path,
        items: items?.map((key) => ({ id: key, path: routes[key].path })),
    }));
}
