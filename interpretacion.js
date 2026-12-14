export const helpers = `
lab_prueba <- function(nombre, p, h0) {
  cat("\\n", nombre, "\\nH0:", h0, "\\np =", format.pval(p), "\\n")
  if (length(p)!=1 || !is.finite(p)) cat("No evaluable\\n") else
    cat(if (p < alpha) "Se rechaza H0" else "No se rechaza H0 (no demuestra que sea verdadera)", "\\n")
}
lab_seguro <- function(expr) tryCatch(expr, error=function(e) cat("\\nPrueba no disponible:", conditionMessage(e), "\\n"))
lab_paquete <- function(p) if (!requireNamespace(p, quietly=TRUE)) stop(paste("Prepara el paquete",p,"desde el menú"))
`;
