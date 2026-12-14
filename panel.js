export function panel({y,x,time,id , tests}) {return `
lab_paquete("plm")
d <- base[,c(${[y,...x,id,time].join(',')}),drop=FALSE]
names(d) <- c("y",paste0("x",seq_len(${x.length})),"individuo","tiempo")
d <- na.omit(d); stopifnot(is.numeric(d$y), !anyDuplicated(d[c("individuo","tiempo")]))
pd <- plm::pdata.frame(d,index=c("individuo","tiempo"))
print(plm::pdim(pd)); f <- reformulate(paste0("x",seq_len(${x.length})),response="y")
pooled <- plm::plm(f,data=pd,model="pooling")
fijo <- plm::plm(f,data=pd,model="within")
print(summary(pooled)); print(summary(fijo))
${tests.has("f") ? `lab_seguro({t<-plm::pFtest(fijo,pooled); lab_prueba("F efectos fijos",t$p.value,"Sin efectos individuales fijos")})` : ""}
${tests.has("lm") ? `lab_seguro({t<-plm::plmtest(pooled,type="bp"); lab_prueba("LM Breusch-Pagan",t$p.value,"Sin efectos aleatorios individuales")})` : ""}
lab_seguro({aleatorio <- plm::plm(f,data=pd,model="random"); print(summary(aleatorio))})
${tests.has("hausman") ? `lab_seguro({t<-plm::phtest(fijo,aleatorio); lab_prueba("Hausman",t$p.value,"Diferencias de coeficientes no sistemáticas")})` : ""}
${tests.has("wooldridge") ? `lab_seguro({t<-plm::pwartest(fijo); lab_prueba("Wooldridge",t$p.value,"Sin autocorrelación idiosincrática")})` : ""}
${tests.has("pesaran") ? `lab_seguro({t<-plm::pcdtest(fijo,test="cd"); lab_prueba("Pesaran CD",t$p.value,"Independencia transversal")})` : ""}
${tests.has("robust") ? `lab_seguro({lab_paquete("lmtest"); print(lmtest::coeftest(fijo,vcov.=plm::vcovHC(fijo,method="arellano",type="HC1",cluster="group")))})` : ""}
cat("Variables explicativas (en orden):",${JSON.stringify(x.map(v=>JSON.parse(v)).join(', '))},"\\n")
`};
