
# GameData-Importer

Herramienta de automatización desarrollada con Node.js para importar registros de videojuegos desde archivos CSV hacia una base de datos MySQL.

El sistema valida los datos, detecta registros duplicados, inserta únicamente los registros válidos y genera un reporte automático con los resultados del proceso.

## Características

- Lectura automática de archivos CSV.
- Validación de campos y formatos.
- Detección de videojuegos duplicados.
- Inserción de registros válidos en MySQL.
- Generación automática de reportes TXT.
- Resumen de registros importados, duplicados e inválidos.

## Tecnologías utilizadas

- Node.js
- JavaScript
- MySQL
- mysql2
- csv-parse
- dotenv

## Estructura del proyecto

```text
GameData-Importer/
├── data/
│   └── videojuegos.csv
├── index.js
├── reporte.txt
├── package.json
├── package-lock.json
├── .env
└── .gitignore
```

## Requisitos

- Node.js instalado.
- MySQL en funcionamiento.
- Una base de datos llamada `videojuegos_db`.
- Una tabla `videojuegos` con los campos correspondientes.

## Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/Esteban4k-ai/GameData-Importer.git
```

2. Entrar en la carpeta:

```bash
cd GameData-Importer
```

3. Instalar las dependencias:

```bash
npm install
```

4. Crear un archivo `.env` en la carpeta principal:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=videojuegos_db
```

Configurar las credenciales según el entorno local.

## Formato del archivo CSV

El archivo debe contener las siguientes columnas:

```csv
titulo,genero,plataforma,anio,puntuacion
Hollow Knight,Metroidvania,PC,2017,9.7
Elden Ring,RPG,PC,2022,9.8
Celeste,Plataformas,PC,2018,9.5
```

## Ejecución

Con MySQL funcionando y el archivo CSV preparado, ejecutar:

```bash
node index.js
```

El programa procesará los registros automáticamente y mostrará un resumen en la terminal.

También generará un archivo `reporte.txt` con el resultado detallado de la importación.

## Proceso de automatización

El sistema sigue tres etapas principales:

1. **Extract:** obtiene los registros desde el archivo CSV.
2. **Transform:** valida los datos y comprueba si existen duplicados.
3. **Load:** inserta los registros válidos en la base de datos MySQL.

Este flujo corresponde a un proceso ETL (Extract, Transform, Load).

## Autor

Esteban Frassa Alaniz

Estudiante de Desarrollo de Software.

GitHub: https://github.com/Esteban4k-ai
