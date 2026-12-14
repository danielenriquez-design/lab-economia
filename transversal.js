export function transversal({y,x, tests,direction="two.sided"}) {return `
d <- base[, c(${[y,...x].join(',')}), drop=FALSE]
names(d) <- c("y",paste0("x",seq_len(ncol(d)-1)))
d <- na.omit(d)
stopifnot(is.numeric(d$y), nrow(d)>ncol(d))
modelo <- lm(y ~ ., data=d)
print(summary(modelo))
print(confint(modelo,level=1-alpha))
${direction==='two.sided'?'':`cat("Contrastes unilaterales H1: ${direction==='greater'?'> 0':'< 0'} (coeficientes; summary conserva p bilaterales)\\n"); tt <- coef(summary(modelo))[,3]; print(pt(tt, df.residual(modelo),lower.tail=${direction==='less'?'TRUE':'FALSE'}))`}
cat("Observaciones utilizadas:",nobs(modelo),"\\nVariables explicativas (en orden):", ${JSON.stringify(x.map(v=>JSON.parse(v)).join(', '))},"\\n")
${tests.has("shapiro") ? `lab_seguro({s <- shapiro.test(residuals(modelo)); lab_prueba("Shapiro-Wilk",s$p.value,"Normalidad de residuos")})` : ""}
${tests.has("bp") ? `lab_seguro({lab_paquete("lmtest"); t <- lmtest::bptest(modelo); lab_prueba("Breusch-Pagan",t$p.value,"Varianza constante")})` : ""}
${tests.has("reset") ? `lab_seguro({lab_paquete("lmtest"); t <- lmtest::resettest(modelo); lab_prueba("Ramsey RESET",t$p.value,"Especificación funcional adecuada")})` : ""}
${tests.has("vif") ? `lab_seguro({if(length(coef(modelo))>2){lab_paquete("car"); print(car::vif(modelo))} else cat("VIF no necesario con un predictor\\n")})` : ""}
${tests.has("robust") ? `lab_seguro({lab_paquete("sandwich"); lab_paquete("lmtest"); print(lmtest::coeftest(modelo,vcov.=sandwich::vcovHC(modelo,type="HC3")))})` : ""}
${tests.has("plots") ? `plot(modelo,which=1:4)` : ""}
`};
