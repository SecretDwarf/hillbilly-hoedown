// Treat a cancelled gesture or portrait/landscape transition as a fresh input boundary.
export function bindInputInterruptions(view,neutralize){
 const orientation=view.matchMedia('(orientation: portrait)');
 orientation.addEventListener('change',neutralize);
 // Capture phase also catches a cancel on a control before its own event handler.
 view.addEventListener('pointercancel',neutralize,true);
}
