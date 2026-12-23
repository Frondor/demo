// Ajustes de la landing. Los originales de modelado se conservan por separado.
export const SCENE = {
  model: `${import.meta.env.BASE_URL}zuly/assets/model/swift.glb`,
  views: {
    hero:  { orbit: '35deg 76deg 76%', mobileOrbit: '35deg 76deg 106%', label: 'Perspectiva' },
    front: { orbit: '0deg 82deg 72%', mobileOrbit: '0deg 82deg 82%', label: 'Frente' },
    side:  { orbit: '90deg 82deg 82%', mobileOrbit: '90deg 82deg 120%', label: 'Lateral' },
    rear:  { orbit: '180deg 82deg 72%', mobileOrbit: '180deg 82deg 82%', label: 'Trasera' },
    paint: { orbit: '32deg 65deg 45%', mobileOrbit: '32deg 65deg 65%', target: '0m .6m -.3m', fieldOfView: '20deg', label: 'Detalle de la pintura perlada' },
    roof: { orbit: '40deg 35deg 50%', mobileOrbit: '40deg 35deg 75%', target: '0m 1.05m -1.5m', fieldOfView: '23deg', label: 'Detalle del techo negro piano' },
  },
  fieldOfView: '26deg',
  exposure: 1.0,
  // Reservado para cambios solicitados después: nunca se aplica por defecto.
  materialOverrides: {},
};
