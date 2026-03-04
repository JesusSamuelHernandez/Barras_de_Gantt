am5.ready(function() {

    // Crear el elemento raíz
    var root = am5.Root.new("chartdiv");

    // Establecer idioma español
    root.locale = am5locales_es_ES;

    // Traducciones del toolbar del Gantt (no incluidas en el locale base)
    Object.assign(root.locale, {
      "Add task":      "Agregar tarea",
      "Add milestone": "Agregar hito",
      "Edit task":     "Editar tarea",
      "Move up":       "Mover arriba",
      "Move down":     "Mover abajo",
      "Undo changes":  "Deshacer cambios",
      "Delete task":   "Eliminar tarea",
      "Task":          "Tarea",
      "Milestone":     "Hito",
      "Progress":      "Progreso",
      "Start":         "Inicio",
      "End":           "Fin",
      "Duration":      "Duración",
      "days":          "días"
    });

    // Establecer temas
    root.setThemes([ am5themes_Animated.new(root) ]);

    // Crear el gráfico Gantt
    var gantt = root.container.children.push(am5gantt.Gantt.new(root, {}));

    // --- DEFINICIÓN DE ACTIVIDADES (Estructura) ---
    gantt.yAxis.data.setAll([
      { name: "1. Investigación y Diseño", id: "fase_1" },
      { name: "Análisis de Mercado", id: "task_1", parentId: "fase_1" },
      { name: "Diseño de UX/UI", id: "task_2", parentId: "fase_1" },
      
      { name: "2. Desarrollo Core", id: "fase_2" },
      { name: "Setup de Infraestructura", id: "task_3", parentId: "fase_2" },
      { name: "Desarrollo Backend", id: "task_4", parentId: "fase_2" },
      { name: "Desarrollo Frontend", id: "task_5", parentId: "fase_2" },

      { name: "3. QA y Pruebas", id: "fase_3" },
      { name: "Pruebas Unitarias", id: "task_6", parentId: "fase_3" },
      { name: "Beta Testing", id: "task_7", parentId: "fase_3" },

      { name: "4. Lanzamiento", id: "fase_4" },
      { name: "Despliegue Final", id: "task_8", parentId: "fase_4" }
    ]);

    // --- DEFINICIÓN DE TIEMPOS Y PROGRESO ---
    // Nota: Los tiempos están en milisegundos (timestamp). 
    // He configurado fechas para el año 2026.
    
    gantt.series.data.setAll([
      // Fase 1: Investigación
      { id: "fase_1", start: 1767222000000, linkTo: ["fase_2"] }, 
      { id: "task_1", start: 1767222000000, duration: 3, progress: 1, linkTo: ["task_2"] },
      { id: "task_2", start: 1767481200000, duration: 4, progress: 0.8 },

      // Fase 2: Desarrollo
      { id: "fase_2", start: 1767826800000, linkTo: ["fase_3"] },
      { id: "task_3", start: 1767826800000, duration: 2, progress: 0.5, linkTo: ["task_4"] },
      { id: "task_4", start: 1768000000000, duration: 7, progress: 0.2, linkTo: ["task_6"] },
      { id: "task_5", start: 1768000000000, duration: 6, progress: 0.1 },

      // Fase 3: Pruebas
      { id: "fase_3", start: 1768777200000, linkTo: ["fase_4"] },
      { id: "task_6", start: 1768777200000, duration: 3, progress: 0, linkTo: ["task_7"] },
      { id: "task_7", start: 1769036400000, duration: 4, progress: 0 },

      // Fase 4: Lanzamiento
      { id: "fase_4", start: 1769468400000 },
      { id: "task_8", start: 1769468400000, duration: 1, progress: 0 }
    ]);

    // Animación de entrada
    gantt.appear();

    // Plugin de exportación a PDF
    var exporting = am5plugins_exporting.Exporting.new(root, {
        filePrefix: "cronograma-gantt",
        pdfOptions: {
            pageOrientation: "landscape",
            pageSize: "A4"
        }
    });

    document.getElementById("btn-pdf").addEventListener("click", function() {
        var btn     = document.getElementById("btn-pdf");
        var el      = document.getElementById("chartdiv");
        var rowCount   = gantt.yAxis.data.length;
        var fullHeight = (rowCount * 52 + 220) + "px";  // alto calculado por filas
        var prevHeight = el.style.height || "600px";

        btn.disabled = true;
        btn.textContent = "Generando…";

        // 1. Expandir alto para mostrar todas las filas
        el.style.height = fullHeight;
        root.resize();

        // 2. Hacer zoom al rango completo del eje X (0 = inicio, 1 = fin de todos los datos)
        gantt.xAxis.zoom(0, 1);

        // 3. Esperar que amCharts redibuje y exportar
        setTimeout(function() {
            exporting.download("pdf").then(function() {
                // 4. Restaurar estado original
                el.style.height = prevHeight;
                root.resize();
                btn.disabled = false;
                btn.innerHTML = "&#x2B07; Descargar PDF";
            });
        }, 700);
    });

});