// "de" as it is said before a name: d'Aubegivre, du Lac, des Monts de Fer, de la Mer partie.
export function de(name) {
  if (/^Les /.test(name)) return 'des ' + name.slice(4);
  if (/^Le /.test(name)) return 'du ' + name.slice(3);
  if (/^La |^L'/.test(name)) return 'de l' + name.slice(1);
  return (/^[AEIOUYÀÂÉÈÊÎÔŒ]/.test(name) ? "d'" : 'de ') + name;
}
