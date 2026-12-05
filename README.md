# SGCV · Demostración estática

Versión interactiva del cliente Angular de SGCV. Incluye tres canales de temperatura simulados con actualizaciones cada dos segundos, histórico del día, configuración de sensores guardada en el navegador, dos interruptores de ventilación simulados y un directorio de usuarios de ejemplo.

El catálogo de ejemplo mide tomates cherry, pepinos y lechugas. En la configuración se puede cambiar su nombre, área e icono. Los cambios en sensores y los usuarios ficticios se conservan en el navegador. **Restablecer demo**, en el menú principal, restaura los ejemplos y apaga los ventiladores simulados.

Los tres canales están registrados al entrar. Para probar el alta, elimina un registro y vuelve a asociar su canal desde **Añadir sensor**. Eliminar un registro retira sus metadatos del catálogo. El canal simulado sigue enviando lecturas, igual que en la arquitectura original.

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm start
```

Abre [la demo local](http://localhost:4200/). No depende de Node.js como servidor de aplicación, PostgreSQL ni un ESP32.

## Publicación

```sh
pnpm build
```

Sirve el contenido de `dist/client/browser` desde cualquier servidor estático. El build usa una base relativa y rutas con hash para funcionar también bajo un subdirectorio.
