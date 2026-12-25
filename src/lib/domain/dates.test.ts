import { describe, expect, it } from "vitest";
import { datesOf, quincenaByKey } from "./payroll";
import { isRealDate } from "./time";

// El año 0000 daba error 500 en Nómina y Ganancias, y la última quincena de 9999 dejaba el servidor en un bucle sin fin.
describe("años fuera de rango", () => {
  it.each(["0000-01-1", "0999-05-2", "2200-01-1", "9999-12-2"])("rechaza la quincena %s", (key) => {
    expect(quincenaByKey(key)).toBeNull();
  });

  it.each(["0000-01-01", "1899-12-31", "2200-01-01", "9999-12-31", "2027-02-31"])("rechaza la fecha %s", (date) => {
    expect(isRealDate(date)).toBe(false);
  });

  it("acepta los extremos y termina de contarlos", () => {
    expect(isRealDate("1900-01-01")).toBe(true);
    expect(isRealDate("2199-12-31")).toBe(true);
    expect(datesOf(quincenaByKey("2199-12-2")!)).toHaveLength(16);
  });
});
