export const gameModes = {
  '5v5': { players: 10 },
  '2v2': { players: 4 },
}

const illustratedMaps = {
  cs_italy: 'Italy', cs_office: 'Office', de_dust2: 'Dust II', de_eldorado: 'El Dorado',
  de_inferno: 'Inferno', de_mirage: 'Mirage', de_nuke: 'Nuke', de_overpass: 'Overpass',
  de_poseidon: 'Poseidon', de_train: 'Train', de_vertigo: 'Vertigo',
}

export function describeMap(id) {
  if (Object.hasOwn(illustratedMaps, id)) return { name: illustratedMaps[id], image: `/images/maps/${id}.jpg` }
  const name = id.replace(/^(de|cs)_/, '').replaceAll('_', ' ')
  return { name: name.charAt(0).toUpperCase() + name.slice(1), image: null }
}
