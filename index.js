
require("dotenv").config();

const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");

// Lee los videojuegos del archivo CSV
function leerCSV() {
    const ruta = path.join(__dirname, "data", "videojuegos.csv");
    const contenido = fs.readFileSync(ruta, "utf8");

    return parse(contenido, {
        columns: true,
        skip_empty_lines: true,
        trim: true
    });
}

// Comprueba que los datos sean válidos
function validarVideojuego(juego) {
    const errores = [];

    if (!juego.titulo || !juego.titulo.trim()) {
        errores.push("Título vacío");
    }

    if (!juego.genero || !juego.genero.trim()) {
        errores.push("Género vacío");
    }

    if (!juego.plataforma || !juego.plataforma.trim()) {
        errores.push("Plataforma vacía");
    }

    if (!juego.anio || !String(juego.anio).trim()) {
        errores.push("Año vacío");
    } else {
        const anio = Number(juego.anio);

        if (
            !Number.isInteger(anio) ||
            anio < 1950 ||
            anio > new Date().getFullYear()
        ) {
            errores.push("Año inválido");
        }
    }

    if (
        juego.puntuacion === undefined ||
        juego.puntuacion === null ||
        String(juego.puntuacion).trim() === ""
    ) {
        errores.push("Puntuación vacía");
    } else {
        const puntuacion = Number(juego.puntuacion);

        if (
            !Number.isFinite(puntuacion) ||
            puntuacion < 0 ||
            puntuacion > 10
        ) {
            errores.push("Puntuación inválida");
        }
    }

    return errores;
}

// Genera un archivo con el resultado de la importación
function generarReporte(importados, duplicados, invalidos, detalles) {
    const fecha = new Date().toLocaleString("es-AR");

    let contenido = "";

    contenido += "====================================\n";
    contenido += "       GAMEDATA IMPORTER\n";
    contenido += "       REPORTE DE IMPORTACIÓN\n";
    contenido += "====================================\n\n";

    contenido += `Fecha: ${fecha}\n\n`;

    contenido += "RESUMEN\n";
    contenido += "------------------------------------\n";
    contenido += `Importados: ${importados}\n`;
    contenido += `Duplicados: ${duplicados}\n`;
    contenido += `Inválidos: ${invalidos}\n`;
    contenido += `Total procesado: ${detalles.length}\n\n`;

    contenido += "DETALLE DE REGISTROS\n";
    contenido += "------------------------------------\n";

    for (const detalle of detalles) {
        contenido += `Fila CSV ${detalle.fila}: ${detalle.titulo}\n`;
        contenido += `Estado: ${detalle.estado}\n`;

        if (detalle.motivo) {
            contenido += `Motivo: ${detalle.motivo}\n`;
        }

        contenido += "\n";
    }

    contenido += "====================================\n";
    contenido += "       FIN DEL REPORTE\n";
    contenido += "====================================\n";

    const rutaReporte = path.join(__dirname, "reporte.txt");

    fs.writeFileSync(rutaReporte, contenido, "utf8");

    console.log("\n📄 Reporte generado: reporte.txt");
}

// Ejecuta el proceso de importación
async function importarVideojuegos() {
    let conexion;

    try {
        console.log("\n===== GAMEDATA IMPORTER =====\n");

        const videojuegos = leerCSV();

        console.log(`Registros encontrados: ${videojuegos.length}\n`);

        conexion = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log("Conexión a MySQL exitosa.\n");

        let importados = 0;
        let duplicados = 0;
        let invalidos = 0;

        const detalles = [];

        for (let i = 0; i < videojuegos.length; i++) {
            const juego = videojuegos[i];
            const numeroFila = i + 2;

            const errores = validarVideojuego(juego);

            // Registro inválido
            if (errores.length > 0) {
                invalidos++;

                console.log(
                    `❌ ${juego.titulo || "Sin título"}: ${errores.join(", ")}`
                );

                detalles.push({
                    fila: numeroFila,
                    titulo: juego.titulo || "Sin título",
                    estado: "INVÁLIDO",
                    motivo: errores.join(", ")
                });

                continue;
            }

            // Comprueba si el videojuego ya existe
            const [existentes] = await conexion.execute(
                "SELECT id FROM videojuegos WHERE titulo = ? AND plataforma = ?",
                [juego.titulo.trim(), juego.plataforma.trim()]
            );

            if (existentes.length > 0) {
                duplicados++;

                console.log(
                    `⚠️ ${juego.titulo}: ya existe en la base de datos.`
                );

                detalles.push({
                    fila: numeroFila,
                    titulo: juego.titulo,
                    estado: "DUPLICADO",
                    motivo: "Ya existe en la base de datos."
                });

                continue;
            }

            // Inserta el videojuego
            await conexion.execute(
                `INSERT INTO videojuegos
                (titulo, genero, plataforma, anio, puntuacion)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    juego.titulo.trim(),
                    juego.genero.trim(),
                    juego.plataforma.trim(),
                    Number(juego.anio),
                    Number(juego.puntuacion)
                ]
            );

            importados++;

            console.log(`✅ ${juego.titulo}: importado correctamente.`);

            detalles.push({
                fila: numeroFila,
                titulo: juego.titulo,
                estado: "IMPORTADO",
                motivo: "Registro agregado correctamente."
            });
        }

        console.log("\n===== RESUMEN DE IMPORTACIÓN =====");
        console.log(`✅ Importados: ${importados}`);
        console.log(`⚠️ Duplicados: ${duplicados}`);
        console.log(`❌ Inválidos: ${invalidos}`);
        console.log(`📦 Total procesado: ${videojuegos.length}`);

        generarReporte(importados, duplicados, invalidos, detalles);

    } catch (error) {
        console.error("\nError durante la importación:", error.message);

    } finally {
        if (conexion) {
            await conexion.end();
        }
    }
}

importarVideojuegos();
