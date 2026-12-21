// Le moteur des exercices (legacy_d3.js) embarque déjà sa propre copie de three.js : on efface sa marque
// pour que cette seconde copie (indépendante, avec le skinning DQS) ne déclenche pas d'avertissement.
if (typeof window !== 'undefined') { try { delete window.__THREE__; } catch (e) { window.__THREE__ = undefined; } }
