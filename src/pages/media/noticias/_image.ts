import type { APIRoute, GetStaticPaths } from 'astro';
import { readEditorialImage } from '../../../../scripts/editorial-images.ts';
import { newsImages } from '../../../content/editorial';

// Com trailingSlash "always", o Astro precisa da extensão fixa na rota para
// servir /foto.jpg (sem barra final) também na prévia de desenvolvimento.
export function pathsFor(extension: string): GetStaticPaths {
  return async () =>
    [...new Set(await newsImages())]
      .filter((name) => name.endsWith(extension))
      .map((name) => ({
        params: { arquivo: name.slice(0, -extension.length) },
        props: { name },
      }));
}

export const GET: APIRoute<{ name: string }> = async ({ props }) => {
  const { bytes, mime } = await readEditorialImage(props.name);
  return new Response(bytes, { headers: { 'Content-Type': mime } });
};
