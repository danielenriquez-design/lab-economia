export function series({y,time,freq,order,h , tests}) {return `
d <- base[,c(${y},${time}),drop=FALSE]; names(d)<-c("y","tiempo")
stopifnot(is.numeric(d$y), !anyNA(d), !anyDuplicated(d$tiempo), all(is.finite(d$y)))
d <- d[order(d$tiempo),]; x <- ts(d$y,frequency=${freq})
cat("Verifica que los intervalos temporales sean regulares y que no falten períodos.\\n")
${tests.has("acf") ? `plot(x, main="Serie temporal"); acf(x); pacf(x)` : `plot(x, main="Serie temporal")`}
${tests.has("adf") ? `lab_seguro({lab_paquete("tseries"); t<-tseries::adf.test(x); lab_prueba("ADF",t$p.value,"Raíz unitaria")})` : ""}
${tests.has("kpss") ? `lab_seguro({lab_paquete("tseries"); t<-tseries::kpss.test(x); lab_prueba("KPSS",t$p.value,"Estacionariedad en nivel")})` : ""}
modelo <- arima(x,order=c(${order}))
print(modelo)
r <- na.omit(residuals(modelo)); lag <- min(10,floor(length(r)/5)); gl <- ${order.split(',').map(Number).filter((_,i)=>i!==1).reduce((a,b)=>a+b,0)}
${tests.has("ljung") ? `lab_seguro({if(lag<=gl) stop("Serie demasiado corta para Ljung-Box con este orden"); t<-Box.test(r,lag=lag,type="Ljung-Box",fitdf=gl); lab_prueba("Ljung-Box",t$p.value,"Sin autocorrelación hasta el rezago seleccionado")})` : ""}
${tests.has("resplot") ? `acf(r,main="ACF de residuos")` : ""}
${tests.has("shapiro") ? `lab_seguro({t<-shapiro.test(r); lab_prueba("Shapiro-Wilk",t$p.value,"Normalidad de residuos")})` : ""}
p <- predict(modelo,n.ahead=${h}); print(p)
`};
