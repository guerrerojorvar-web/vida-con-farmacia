# Vida con farmacia

Página estática de información técnica para el área de la salud, diseñada con Material Design 3.

## Ejecución local

Abre `index.html` directamente o inicia un servidor estático:

```powershell
python -m http.server 8080
```

Luego visita `http://localhost:8080`.

## Conectar Supabase

1. Ejecuta `supabase/schema.sql` en el editor SQL de tu proyecto.
2. Copia la URL del proyecto y la clave anon/public en `supabase-config.js`.
3. Despliega los archivos a Cloudflare Pages.

La tabla esperada se llama `resources` y debe tener los campos usados por `script.js`.
Mientras no haya configuración, la página muestra recursos de demostración.
