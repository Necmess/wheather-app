import { useRef, useState } from "react";

const GLOBE_CENTER = 320;
const GLOBE_RADIUS = 272;

const LAND_POLYGONS = [
  [
    [-168, 72], [-156, 70], [-146, 72], [-137, 70], [-130, 61],
    [-124, 57], [-123, 49], [-116, 48], [-111, 44], [-106, 31],
    [-100, 29], [-97, 25], [-91, 18], [-86, 16], [-83, 10],
    [-77, 8], [-79, 17], [-75, 20], [-78, 26], [-81, 25],
    [-80, 31], [-75, 35], [-69, 44], [-61, 48], [-58, 53],
    [-65, 59], [-61, 63], [-69, 68], [-84, 73], [-105, 73],
    [-126, 76], [-147, 75],
  ],
  [
    [-81, 12], [-76, 10], [-72, 12], [-69, 10], [-66, 6],
    [-61, 5], [-57, 2], [-52, 5], [-49, 1], [-45, -3],
    [-42, -10], [-38, -14], [-35, -22], [-39, -29], [-45, -31],
    [-48, -38], [-53, -46], [-59, -51], [-65, -55], [-70, -52],
    [-74, -45], [-72, -35], [-75, -25], [-73, -14], [-78, -5],
    [-80, 4],
  ],
  [
    [-18, 37], [-7, 37], [-1, 43], [6, 43], [12, 46],
    [19, 45], [25, 41], [29, 45], [37, 43], [40, 37],
    [34, 32], [39, 29], [34, 23], [42, 14], [50, 12],
    [52, 4], [45, -2], [41, -11], [36, -18], [34, -27],
    [27, -34], [18, -35], [12, -29], [7, -34], [-1, -35],
    [-8, -27], [-13, -18], [-16, -8], [-13, 2], [-8, 9],
    [-13, 20],
  ],
  [
    [-10, 36], [-5, 43], [3, 43], [8, 48], [17, 54],
    [28, 56], [38, 57], [47, 62], [58, 57], [68, 62],
    [79, 69], [92, 72], [107, 75], [126, 72], [143, 66],
    [157, 59], [170, 57], [178, 49], [166, 43], [153, 45],
    [143, 39], [133, 35], [125, 32], [119, 25], [111, 23],
    [105, 17], [99, 10], [91, 8], [86, 16], [78, 20],
    [72, 25], [62, 24], [55, 27], [48, 31], [40, 36],
    [31, 42], [22, 40], [15, 38], [7, 39], [-1, 38],
  ],
  [
    [95, 21], [101, 16], [105, 8], [112, 4], [116, -1],
    [122, -8], [130, -8], [136, -2], [141, -4], [146, -8],
    [153, -7], [157, -3], [154, 3], [147, 5], [142, 10],
    [136, 17], [128, 20], [121, 24], [113, 22], [106, 26],
  ],
  [
    [113, -22], [119, -17], [128, -14], [137, -12], [147, -14],
    [153, -20], [151, -29], [145, -38], [136, -40], [126, -38],
    [119, -34], [113, -29],
  ],
  [
    [-180, -64], [-150, -68], [-120, -71], [-90, -70], [-60, -73],
    [-30, -69], [0, -66], [30, -69], [60, -72], [90, -69],
    [120, -67], [150, -70], [180, -64], [180, -90], [-180, -90],
  ],
  [
    [-53, 70], [-47, 76], [-40, 82], [-28, 83], [-18, 77],
    [-22, 69], [-32, 64], [-43, 65],
  ],
  [
    [130, 32], [135, 35], [141, 40], [145, 44], [143, 39],
    [137, 35],
  ],
  [
    [4, 51], [8, 54], [14, 54], [18, 58], [24, 60], [28, 57],
    [24, 53], [18, 50], [12, 48],
  ],
];

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians) {
  return (radians * 180) / Math.PI;
}

function projectPoint(latitude, longitude, viewLatitude, viewLongitude) {
  const latitudeRadians = toRadians(latitude);
  const viewLatitudeRadians = toRadians(viewLatitude);
  const longitudeDifference = toRadians(longitude - viewLongitude);
  const x = Math.cos(latitudeRadians) * Math.sin(longitudeDifference);
  const y =
    Math.sin(latitudeRadians) * Math.cos(viewLatitudeRadians) -
    Math.cos(latitudeRadians) *
      Math.cos(longitudeDifference) *
      Math.sin(viewLatitudeRadians);
  const visibility =
    Math.sin(viewLatitudeRadians) * Math.sin(latitudeRadians) +
    Math.cos(viewLatitudeRadians) *
      Math.cos(latitudeRadians) *
      Math.cos(longitudeDifference);

  return {
    x: GLOBE_CENTER + x * GLOBE_RADIUS,
    y: GLOBE_CENTER - y * GLOBE_RADIUS,
    visible: visibility >= -0.02,
  };
}

function getGridLines(viewLatitude, viewLongitude) {
  const lines = [];

  for (const latitude of [-60, -30, 0, 30, 60]) {
    lines.push(
      Array.from({ length: 73 }, (_, index) =>
        projectPoint(latitude, -180 + index * 5, viewLatitude, viewLongitude)
      )
    );
  }

  for (const longitude of [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180]) {
    lines.push(
      Array.from({ length: 37 }, (_, index) =>
        projectPoint(-90 + index * 5, longitude, viewLatitude, viewLongitude)
      )
    );
  }

  return lines;
}

function getPath(points) {
  let path = "";
  let hasVisiblePoint = false;

  points.forEach((point, index) => {
    if (point.visible) {
      path += `${index === 0 || !points[index - 1].visible ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)} `;
      hasVisiblePoint = true;
    }
  });

  return hasVisiblePoint ? path : null;
}

function getCoordinatesFromPointer(event, svgElement, viewLatitude, viewLongitude) {
  const bounds = svgElement.getBoundingClientRect();
  const scaleX = 640 / bounds.width;
  const scaleY = 640 / bounds.height;
  const x = (event.clientX - bounds.left) * scaleX;
  const y = (event.clientY - bounds.top) * scaleY;
  const normalizedX = (x - GLOBE_CENTER) / GLOBE_RADIUS;
  const normalizedY = (GLOBE_CENTER - y) / GLOBE_RADIUS;
  const distanceSquared = normalizedX ** 2 + normalizedY ** 2;

  if (distanceSquared > 1) return null;

  const normalizedZ = Math.sqrt(1 - distanceSquared);
  const viewLatitudeRadians = toRadians(viewLatitude);
  const latitude = Math.asin(
    normalizedY * Math.cos(viewLatitudeRadians) +
      normalizedZ * Math.sin(viewLatitudeRadians)
  );
  const longitudeDifference = Math.atan2(
    normalizedX,
    normalizedZ * Math.cos(viewLatitudeRadians) -
      normalizedY * Math.sin(viewLatitudeRadians)
  );

  return {
    lat: Number(toDegrees(latitude).toFixed(2)),
    lon: Number(
      ((((viewLongitude + toDegrees(longitudeDifference) + 540) % 360) - 180).toFixed(2))
    ),
  };
}

export default function Globe({ markers, selectedLocation, onSelectLocation }) {
  const svgRef = useRef(null);
  const pointerRef = useRef(null);
  const [view, setView] = useState({ latitude: 18, longitude: 10 });
  const gridLines = getGridLines(view.latitude, view.longitude);
  const selectedPoint = selectedLocation
    ? projectPoint(selectedLocation.lat, selectedLocation.lon, view.latitude, view.longitude)
    : null;

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startLatitude: view.latitude,
      startLongitude: view.longitude,
      moved: false,
    };
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;

    const deltaX = event.clientX - pointer.startX;
    const deltaY = event.clientY - pointer.startY;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 6) pointer.moved = true;

    setView({
      latitude: Math.max(-65, Math.min(65, pointer.startLatitude + deltaY * 0.22)),
      longitude: pointer.startLongitude - deltaX * 0.28,
    });
  };

  const handlePointerUp = (event) => {
    const pointer = pointerRef.current;
    pointerRef.current = null;
    if (!pointer || pointer.id !== event.pointerId || pointer.moved) return;

    const coordinates = getCoordinatesFromPointer(
      event,
      svgRef.current,
      view.latitude,
      view.longitude
    );
    if (coordinates) onSelectLocation(coordinates);
  };

  return (
    <div className="globe-shell">
      <div className="globe-hint">지구본을 드래그하거나 원하는 위치를 클릭하세요</div>
      <svg
        ref={svgRef}
        className="globe"
        viewBox="0 0 640 640"
        role="img"
        aria-label="클릭해서 위치를 선택할 수 있는 지구본"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerRef.current = null;
        }}
      >
        <defs>
          <radialGradient id="globe-fill" cx="35%" cy="28%">
            <stop offset="0%" stopColor="#214d84" />
            <stop offset="58%" stopColor="#0b2a53" />
            <stop offset="100%" stopColor="#06152e" />
          </radialGradient>
          <filter id="globe-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        <circle className="globe-shadow" cx={GLOBE_CENTER} cy={GLOBE_CENTER + 18} r={GLOBE_RADIUS - 4} />
        <circle className="globe-ocean" cx={GLOBE_CENTER} cy={GLOBE_CENTER} r={GLOBE_RADIUS} />

        <g className="globe-grid">
          {gridLines.map((line, index) => {
            const path = getPath(line);
            return path ? <path key={index} d={path} /> : null;
          })}
        </g>

        <g className="globe-land">
          {LAND_POLYGONS.map((polygon, index) => {
            const projectedPolygon = polygon.map(([longitude, latitude]) =>
              projectPoint(latitude, longitude, view.latitude, view.longitude)
            );
            const path = getPath([...projectedPolygon, projectedPolygon[0]]);
            return path ? <path key={index} d={`${path} Z`} /> : null;
          })}
        </g>

        <g className="globe-markers">
          {markers.map((marker) => {
            const point = projectPoint(marker.lat, marker.lon, view.latitude, view.longitude);
            if (!point.visible) return null;
            return (
              <g
                key={marker.id}
                className="globe-marker"
                role="button"
                tabIndex="0"
                aria-label={`${marker.name} 날씨 보기`}
                transform={`translate(${point.x} ${point.y})`}
                onPointerUp={(event) => {
                  event.stopPropagation();
                  onSelectLocation(marker);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") onSelectLocation(marker);
                }}
              >
                <circle className="marker-halo" r="13" />
                <circle className="marker-dot" r="5" />
                <text x="10" y="4">{marker.name}</text>
              </g>
            );
          })}
          {selectedLocation && selectedPoint?.visible && (
            <g
              className="selected-marker"
              transform={`translate(${selectedPoint.x} ${selectedPoint.y})`}
            >
              <circle className="selected-marker-pulse" r="15" />
              <circle className="selected-marker-dot" r="6" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}
