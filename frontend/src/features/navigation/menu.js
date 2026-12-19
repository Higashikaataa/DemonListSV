const menu = [
    { id: 'list' },
    { id: 'leaderboard', shape: 'inversa' },
    { id: 'creations', shape: 'doble' },
    { id: 'hallOfFame' },
    { id: 'activities', shape: 'inversa' },
];

export function getMenuSections(routes) {
    return menu.map(({ id, shape }) => ({ id, shape, path: routes[id].path }));
}
