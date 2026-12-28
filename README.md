# Soplo

Landing de Soplo, una marca **ficticia** de lámparas de vidrio soplado de Barracas, Buenos Aires. Empieza en la fachada de un edificio de noche: cada ventana encendida es una de las seis lámparas, y se entra a verla puesta en una casa. Después están las seis a escala, de día, y el pedido.

Publicada en https://nahuelmosse.github.io/soplo/.

Es HTML, CSS y JavaScript sin build, en `site/`. Las transiciones son WebGL; sin WebGL la página usa las mismas fotos, y con movimiento reducido no hay zoom. Todas las rutas son relativas, así que funciona bajo el subpath de GitHub Pages.

## Qué es real y qué no

- La marca, las lámparas y los precios son inventados. El formulario no manda ni guarda nada, y lo dice.
- Las fotos están generadas con IA. Las personas que aparecen no existen.

Las tipografías son Bodoni Moda y Archivo, con licencia SIL Open Font License (`site/fonts/*-OFL.txt`).

## Tests

```sh
npm install
npx playwright install chromium
npx playwright test
```

Levantan la página con `apps/e2e/serve.mjs`, en la raíz y bajo `/soplo/`. Con `APP_URL` corren contra otra dirección.
