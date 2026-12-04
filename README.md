# Mercado Universitario

Aplicación web de demostración para publicar, buscar y gestionar productos y servicios entre estudiantes. Está construida con HTML, CSS y JavaScript sin frameworks ni dependencias externas.

## Requisitos

- Un navegador web moderno.
- Para ejecutarla localmente, un servidor web estático (por ejemplo, Apache incluido con XAMPP). No requiere PHP, Node.js ni una base de datos.

## Instalación y ejecución local

1. Copia o clona este proyecto en la carpeta pública de tu servidor web. Con XAMPP en Windows, puedes usar `C:\xampp\htdocs\tarea`.
2. Inicia Apache desde el panel de XAMPP.
3. Abre <http://localhost/tarea/>. La página principal es `index.html`.

También puedes abrir `index.html` directamente en un navegador, aunque usar un servidor local se parece más al despliegue web.

## Datos y limitaciones

La aplicación guarda sus datos y sesión de demostración en `localStorage` del navegador. Los datos no se comparten entre navegadores ni dispositivos y no existe autenticación de servidor, API ni base de datos. No uses este prototipo para almacenar contraseñas o información sensible.

La carpeta `practica/` contiene materiales y vistas de práctica del proyecto. `mercado-universitario.html` es otra página HTML autónoma incluida en el workspace.

## Despliegue en GitHub Pages

El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publica el contenido estático del repositorio cuando hay un push a `main`.

1. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente de despliegue.
2. Espera a que termine el workflow **Deploy GitHub Pages** en la pestaña **Actions**.
3. La URL del sitio será `https://omarlopez654.github.io/tarea/` cuando el repositorio `omarlopez654/tarea` exista y Pages esté habilitado.
