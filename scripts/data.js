const cache = new Map();

export async function loadJSON(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(path).then((response) => {
        if (!response.ok) throw new Error(`Failed to load ${path}`);
        return response.json();
      })
    );
  }
  return cache.get(path);
}

export async function loadSite() {
  return loadJSON("data/site.json");
}

export async function loadRecords() {
  return loadJSON("data/records.json");
}

export async function loadGallery() {
  return loadJSON("data/gallery.json");
}

export async function loadWorks() {
  return loadJSON("data/works.json");
}
