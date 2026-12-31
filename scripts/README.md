# Cómo se actualiza el perfil

El flujo `.github/workflows/snake.yml` corre cada 3 horas, con cada push a `main` y a mano desde la pestaña Actions.

1. Dibuja la serpiente de contribuciones.
2. `logros.mjs` cuenta las descargas de todas las releases y las estrellas de todos los repos, y genera las dos tarjetas.
3. Genera la tarjeta grande de estadísticas (`estadisticas.svg`).
4. Publica las imágenes en la rama `output`, que es de donde las lee el README del perfil.

GitHub puede demorar o saltear ejecuciones programadas, por eso hay varias por día.

Para probar las tarjetas en tu PC:

```
node scripts/logros.mjs dist
```

El número de descargas incluye todos los archivos de cada release, también `latest.json`, que las apps consultan para buscar actualizaciones.
