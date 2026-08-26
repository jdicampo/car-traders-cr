# Activación pendiente de PayPal

El formulario de promoción de **Car Traders** está listo para registrar una solicitud de anuncio destacado por **USD 50**, pero no procesa pagos mientras PayPal no esté activado. Esta separación evita cobrar, capturar tarjetas o marcar una publicación como destacada antes de contar con una confirmación segura de la pasarela.

## Datos necesarios

Para activar la integración se deben añadir `PAYPAL_CLIENT_ID` y `PAYPAL_CLIENT_SECRET` de una cuenta PayPal Business. Primero se recomienda usar las credenciales de Sandbox y una cuenta de comprador de pruebas. Las credenciales de producción se agregan únicamente después de validar el flujo completo.

## Flujo de activación

| Etapa | Acción requerida | Resultado esperado |
| --- | --- | --- |
| Crear orden | El servidor crea una orden PayPal por USD 50 asociada a `promotionOrders`. | La orden queda en estado `pendiente`. |
| Aprobar y capturar | La persona vendedora aprueba el pago desde el componente oficial de PayPal. El servidor captura la orden. | La orden queda en estado `pagado`. |
| Confirmar por webhook | PayPal notifica al servidor el evento de pago completado. La firma del webhook se valida antes de actualizar datos. | El vehículo se marca como `isFeatured` únicamente después de la confirmación. |
| Pruebas | Se prueban pago exitoso, cancelación, rechazo, duplicado y webhook inválido con Sandbox. | No se activa ningún anuncio sin pago confirmado. |

## Controles obligatorios

El secreto de PayPal debe permanecer solo en el servidor. El navegador no puede decidir si un vehículo se destaca: la decisión debe depender de la captura confirmada y del webhook verificado. Cada evento debe conservar el identificador de orden del proveedor para fines de auditoría.
