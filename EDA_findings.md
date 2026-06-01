# EDA — customers.csv (Prueba técnica Ruklo)

> Análisis exploratorio del dataset entregado. Fuente: `_inbox/customers - customers.csv`.

## 1. Forma general
- **271 filas** de datos + 1 cabecera.
- **4 columnas**: `name`, `email`, `phone`, `dni`.
- **Encoding: UTF-8 válido** (verificado a nivel de bytes: "Muñoz" = U+00F1). El `�` que aparece en algunas consolas es un artefacto de render de Windows (cp1252), **no** corrupción del archivo.

## 2. Datos faltantes (vacíos / blancos)
| Columna | Vacíos | % |
|---|---|---|
| name | 0 | 0% |
| email | 20 | 7.4% |
| phone | 3 | 1.1% |
| dni | 107 | 39.5% |

El `dni` falta en ~40% de los registros → no puede ser un campo obligatorio ni la clave de identidad.

## 3. Calidad por campo

### name
- 7 en MAYÚSCULAS, 30 en minúsculas → casing inconsistente.
- Acentos correctos (UTF-8), pero existen variantes sin acento del mismo nombre.
- **Contaminación de campo** (valores que NO son nombres):
  - Email en `name`: `PEPE@gmail.com`, `admin@empresa.test`
  - RUT en `name`: `12.345.678-9`, `17.890.123-4`
  - Fecha en `name`: `01/01/1985`, `15/03/1990`, `1990`
  - Basura: `-`, `???`, `xx`

### email
- 251 no vacíos; **13 claramente malformados**:
  - Sin TLD: `cristobal.vega@gmail`, `mariajose@gmail`
  - Sin `@`: `pedropablogmail.com`, `cristianvilches.gmail.com`, `antonio.perezgmail.com`
  - `@` mal puesto: `@laura.vega@gmail.com`, `pablo.maturana@@gmail.com`, `lucia.castro@gmail.com@`, `alfredo@méndez@gmail.com`
  - Placeholder/basura: `x@x`, `a@a.a`, `_____________________`
- **18 con mayúsculas** (dominios `Gmail.com`, `GMAIL.COM`, `Hotmail.com`).
- **Typos de dominio**: `gmail.con`(5), `gnail.com`, `gamil.com`, `gmial.com`, `gmaill.com`, `hotnail.com`, `hotmial.com`, `yaho.com`.
- Dominios de test: `empresa.test`(5).

### phone
- 268 no vacíos. El patrón dominante (234) es `+56912345XXX` (Chile, formato E.164 sin espacios).
- **Múltiples formatos** del mismo número: con espacios `9 1234 9001`, guiones `+56-9-1235-0001`, paréntesis `(56) 9 1234 9001`, `(+56)91234-9504`, sin `+56`, sin `9`, con espacio interno `+5691234950 3`.
- **Números extranjeros** (no Chile): `+1 555...`, `+39 06...`, `+34 612...`, `+33 6...`, `+44 7700...`, `+49 151...`, `+81 90...`.
- **Basura**: `no tengo`, `sin numero`, `sin telefono`, `N/A`, `---`, `no`, `0`, `123`, `1`.

### dni (RUT chileno)
- 164 no vacíos, 107 vacíos. Formato uniforme `DDDDDDDD-D` o `DDDDDDDD-K`.
- **Dígito verificador: solo 19 de 164 válidos (~12%)**. El ~88% tiene DV incorrecto.
  > Corrección: una versión previa de este EDA reportó 14/9% por un bug en el script Python
  > (reinicio del multiplicador módulo 11 a 3 en vez de 2). El número correcto, verificado
  > contra el RUT de referencia 11.111.111-1, es 19/164. No altera la decisión de diseño.
- Conclusión: los RUT son **sintéticos/secuenciales** (18234567, 17345678…) con DV aleatorio. Validar DV estrictamente rechazaría casi todo → decisión de criterio importante.

## 4. Identidad y duplicados (el hallazgo central)
- 2 filas **idénticas exactas** (Tomás Aguilera, Raúl Salinas).
- **33 emails (lowercased) aparecen en >1 fila → 75 filas involucradas.** Son la **misma persona** ingresada varias veces:
  - mismo email + mismo teléfono, distinto casing de nombre y/o con/sin acento.
  - típicamente una fila "buena" (con dni) + una fila "sucia" (sin dni, nombre en minúsculas, teléfono en otro formato).
  - Ejemplo: `andrea.vega@gmail.com` → `Andrea Vega | +56912354001 | 18555888-8` **y** `andrea vega | +56912354001 | (sin dni)`.
- El **email normalizado (trim+lowercase)** es la clave de identidad natural; el **teléfono normalizado** lo confirma.

## 5. Bloques de datos de prueba detectados
- Filas ~189–198: bloque de "nombres basura" (RUTs, fechas, símbolos en `name`).
- Filas 224–228: cuentas de test (`admin/test/qa/demo/soporte @empresa.test`).
- Filas 246–248: emails placeholder (`a@a.a`, `x@x`, `____`).

## 6. Implicancias para el diseño del servicio
1. **Clave de identidad** = email normalizado (no el dni, que falta 40%).
2. **Normalización en escritura**: trim + colapsar espacios; name a Title Case preservando acentos; email a lowercase; teléfono a E.164 (+56 9 XXXXXXXX cuando sea CL); dni a formato canónico.
3. **Validación vs. tolerancia**: definir qué se rechaza (email sin `@`) vs. qué se acepta con warning (DV de RUT inválido), dado que es data de producción imperfecta.
4. **Deduplicación**: al crear, hacer upsert/merge por email (y quizá por teléfono) en lugar de insertar ciego.
