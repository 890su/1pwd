// Reuse the published site's renderer and component with the extended catalogue data.
// Mount afresh so added entries do not conflict with the origin's SSR hydration markers.
export default element => async (component, props, children, options) => {
  const path=element.getAttribute('data-original-renderer');
  if(!path?.startsWith('/_astro/'))throw new Error('Invalid catalogue renderer');
  const renderer=await import(path);
  return renderer.default(element)(component,props,children,{...options,client:'only'});
};
