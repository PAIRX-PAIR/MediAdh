/** «1 vencida», «3 vencidas»: la cifra con la palabra que le toca. */
export const plural = (n: number, one: string, many: string) => `${n.toLocaleString("es-CO")} ${n === 1 ? one : many}`;
