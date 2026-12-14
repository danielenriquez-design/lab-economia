export const examples = {

descriptiva: `datos <- c(10, 15, 20, 25, 30)

mean(datos)
median(datos)
sd(datos)
var(datos)
summary(datos)`,

regresion: `data(mtcars)

modelo <- lm(mpg ~ wt, data = mtcars)

summary(modelo)`,

multiple: `data(mtcars)

modelo <- lm(mpg ~ wt + hp, data = mtcars)

summary(modelo)`,

normalidad: `modelo <- lm(mpg ~ wt, data = mtcars)

shapiro.test(residuals(modelo))`,

anova: `modelo <- aov(mpg ~ factor(cyl), data = mtcars)

summary(modelo)`,

grafico: `plot(mtcars$wt, mtcars$mpg,
     main = "Peso y consumo",
     xlab = "Peso",
     ylab = "Millas por galon",
     col = "steelblue",
     pch = 19)

abline(lm(mpg ~ wt, data = mtcars),
       col = "red", lwd = 2)`,

arima: `data(AirPassengers)

modelo <- arima(log(AirPassengers),
                order = c(1,1,1))

print(modelo)

plot(AirPassengers)`
};

