// Read-only preview of an already validated course. Preserve driving order, not screen order.
export function renderRoutePreview(course, document = globalThis.document) {
  const list = document.createElement('ol');
  list.className = 'course-route-preview';
  list.setAttribute('aria-label', 'Course route in driving order');
  const stops = [
    ['Start', course.start],
    ...course.gates.map(gate => ['Gate ' + gate.number, gate]),
    ['Finish', course.finish],
  ];
  for (const [label, point] of stops) {
    const item = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = label;
    const coordinates = document.createElement('span');
    coordinates.textContent = 'X ' + point.x + ', Y ' + point.y;
    item.append(name, coordinates);
    list.append(item);
  }
  return list;
}
