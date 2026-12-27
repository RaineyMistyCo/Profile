window.ProfileWorld = {
    objects: [],
    node(tag, attributes = {}, children = []) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
      children.forEach(child => node.append(child));
      return node;
    },
    clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
};
