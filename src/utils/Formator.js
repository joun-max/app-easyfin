import numeral from "numeral";

if (numeral.locales["de"] === undefined) {
  numeral.register("locale", "de", {
    delimiters: {
        thousands: ".",
        decimal: ","
    },
    abbreviations: {
        thousand: "k",
        million: "m",
        billion: "b",
        trillion: "t"
    },
    ordinal: function (e) {
       return 1 === e ? "er" : "ème"
    },
    currency: {
      symbol: "€",
    },
  });
}
numeral.locale("de");

export const FormatNumber = (e) => {
    console.log(typeof e)
//   return numeral(+e).format("0,0" + ["", ".0", ".00"][2]);
return numeral(+e).format("0,0" + ["", ".0", ".00"][2])
    // return (e = "" + e).replace(".", ",")
};
