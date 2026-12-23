export function getItemCountryIds(item) {
  const set = new Set();
  if (Array.isArray(item?.countryIds)) {
    for (const id of item.countryIds) {
      if (id) set.add(String(id));
    }
  }
  if (item?.countryId) {
    set.add(String(item.countryId));
  }
  return Array.from(set);
}

export function itemCoversAnyCountry(item, targetCountryIds) {
  if (!Array.isArray(targetCountryIds) || targetCountryIds.length === 0) {
    return true;
  }
  const itemIds = getItemCountryIds(item);
  return targetCountryIds.some((id) => itemIds.includes(id));
}
