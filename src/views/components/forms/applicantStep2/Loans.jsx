import React from "react";
import {
  Grid,
  Stack,
  Typography,
  Box,
  Divider,
  IconButton,
  Button,
} from "@mui/material";
import { Icon } from "@iconify/react";

function Loans({ formik }) {
  return (
    <>
      <Box mt={2}>
        <Typography as="h4" variant="body1">
          Loans:
          <span style={{ fontWeight: 400 }}>
            {" "}
            Are there rights in Section III in the land register or other loans?
          </span>
        </Typography>
      </Box>
      <Box className="bg_main applicant_form" mt={2} p={3}>
        <Stack direction="row" alignItems="center" gap={5}>
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: "pointer" }}
              // onClick={() => addToFieldArray("parkingSpace")}
            >
              <Box>
                <Icon
                  icon="typcn:plus"
                  className="plus_icon"
                  width={15}
                  height={15}
                />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="body1">
                  Capture another loan
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              gap={2}
              sx={{ cursor: "pointer" }}
              // onClick={() => addToFieldArray("parkingSpace")}
            >
              <Box>
                <Icon
                  icon="typcn:plus"
                  className="plus_icon"
                  width={15}
                  height={15}
                />
              </Box>
              <Box>
                <Typography as="p" color="primary.main" variant="body1">
                  Request loan details
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box marginLeft="auto">
            <Button variant="outlined" size="small">
              No loans available
            </Button>
          </Box>
        </Stack>

        <Box mt={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={2}>
              <label className="f15w400 label_block">Loan type</label>
              <select className="w_100 border_0 ">
                <option value="">--select--</option>
                <option value="Real Estate Loan">Real Estate Loan</option>
                <option value="Building savings loan">
                  Building savings loan
                </option>
                <option value="Promotional loan">Promotional loan</option>
                <option value="Personal Loan">Personal Loan</option>
                <option value="Other loans">Other loans</option>
              </select>
            </Grid>
            <Grid item xs={12} sm={10}>
              <label className="f15w400 label_block">Lender</label>
              <select className="border_0">
                <option value="">Please select...</option>
                <option value="1822direkt">1822direct</option>
                <option value="99hyp">99hyp</option>
                <option value="ACCEDO-Bank">ACCEDO bench</option>
                <option value="AXA">AXA</option>
                <option value="Aachener Bank">Aachen Bank</option>
                <option value="Abrechnungsbank">settlement bank</option>
                <option value="Abrechnungsbank Check24">
                  Settlement bank Check24
                </option>
                <option value="Abrechnungsbausparkasse">
                  Accounting building society
                </option>
                <option value="Abtsgmünder Bank">Abtsgmünder Bank</option>
                <option value="Allgäuer Volksbank">Allgäuer Volksbank</option>
                <option value="Allianz">alliance</option>
                <option value="Allianz/DLVAG">Allianz/DLVAG</option>
                <option value="Alte Leipziger Bauspar">
                  Old Leipzig building society
                </option>
                <option value="Augsburger Aktienbank">
                  Augsburg Aktienbank
                </option>
                <option value="BBBank">BBBank</option>
                <option value="BBVA">BBVA</option>
                <option value="BHW Auslandsfinanzierung">
                  BHW Auslandsfinanzierung
                </option>
                <option value="BHW Bausparkasse">BHW Bausparkasse</option>
                <option value="BKM">BKM</option>
                <option value="BMN">BMN</option>
                <option value="BSK Schwäbisch Hall">BSK Schwäbisch Hall</option>
                <option value="BW Bank">BW Bank</option>
                <option value="Bank 1 Saar">Bank 1 Saar</option>
                <option value="BankaMarch">BankaMarch</option>
                <option value="Bankia">Bankia</option>
                <option value="Bankinter">Bankinter</option>
                <option value="Bankverein Werther">Bankverein Werther</option>
                <option value="BauFi Direkt-Bank">BauFi Direkt-Bank</option>
                <option value="Baufinanz Team Bank">Baufinanz Team Bank</option>
                <option value="Baugeld Bank">Baugeld Bank</option>
                <option value="Bausparkasse Schwäbisch Hall">
                  Bausparkasse Schwäbisch Hall
                </option>
                <option value="Bausparkasse Wüstenrot">
                  Bausparkasse Wüstenrot
                </option>
                <option value="Bensberger Bank eG">Bensberger Bank eG</option>
                <option value="Berliner Sparkasse">Berliner Sparkasse</option>
                <option value="Berliner Volksbank">Berliner Volksbank</option>
                <option value="Bordesholmer Spk">Bordesholmer Spk</option>
                <option value="Brandenburger Bank ">Brandenburger Bank </option>
                <option value="Braunschweigische Landessparkasse">
                  Braunschweigische Landessparkasse
                </option>
                <option value="Bremische Volksbank">Bremische Volksbank</option>
                <option value="CaixaBank">CaixaBank</option>
                <option value="CoBa Darmstadt">CoBa Darmstadt</option>
                <option value="Commerzbank">Commerzbank</option>
                <option value="Commerzbank Test">Commerzbank Test</option>
                <option value="Consors Finanz">Consors Finanz</option>
                <option value="Credit Life">Credit Life</option>
                <option value="CreditFair Bank">CreditFair Bank</option>
                <option value="DB Indiv. Berlin">DB Indiv. Berlin</option>
                <option value="DB Indiv. Frankfurt">DB Indiv. Frankfurt</option>
                <option value="DB Indiv. Hamburg">DB Indiv. Hamburg</option>
                <option value="DB Indiv. München">DB Indiv. München</option>
                <option value="DB Individuell Köln">DB Individuell Köln</option>
                <option value="DEVK">DEVK</option>
                <option value="DKB">DKB</option>
                <option value="DSL Bank">DSL Bank</option>
                <option value="DZ HYP AG">DZ HYP AG</option>
                <option value="DZ HYP AG Test">DZ HYP AG Test</option>
                <option value="DZ HYP Kombination">DZ HYP Kombination</option>
                <option value="DZ PRIVATBANK">DZ PRIVATBANK</option>
                <option value="Degussa Bank">Degussa Bank</option>
                <option value="Deutsche Bank">Deutsche Bank</option>
                <option value="Deutsche Bank SA Espanola">
                  Deutsche Bank SA Espanola
                </option>
                <option value="Dortmunder Volksbank">
                  Dortmunder Volksbank
                </option>
                <option value="ERGO">ERGO</option>
                <option value="Erzgebirgssparkasse">Erzgebirgssparkasse</option>
                <option value="Evangelische Bank">Evangelische Bank</option>
                <option value="Frankenberger Bank">Frankenberger Bank</option>
                <option value="Frankfurter Sparkasse">
                  Frankfurter Sparkasse
                </option>
                <option value="Frankfurter Voba ">Frankfurter Voba </option>
                <option value="Förde Sparkasse Vermittlungsangebot">
                  Förde Sparkasse Vermittlungsangebot
                </option>
                <option value="GP Sparda Test">GP Sparda Test</option>
                <option value="Generali">Generali</option>
                <option value="Genobank Unterallgäu eG">
                  Genobank Unterallgäu eG
                </option>
                <option value="Genopace Default Produzent">
                  Genopace Default Produzent
                </option>
                <option value="Genopace PSD Test">Genopace PSD Test</option>
                <option value="Gestalterbank">Gestalterbank</option>
                <option value="Gladbacher Bank">Gladbacher Bank</option>
                <option value="Gladbacher Bank AG">Gladbacher Bank AG</option>
                <option value="Gladbacher Bank Nachrang">
                  Gladbacher Bank Nachrang
                </option>
                <option value="Grafschafter Volksbank eG">
                  Grafschafter Volksbank eG
                </option>
                <option value="HDI">HDI</option>
                <option value="HLB KSK Sigmaringen">HLB KSK Sigmaringen</option>
                <option value="HUK-COBURG">HUK-COBURG</option>
                <option value="Hamburger Sparkasse">Hamburger Sparkasse</option>
                <option value="Hamburger Volksbank">Hamburger Volksbank</option>
                <option value="Hannoversche">Hannoversche</option>
                <option value="Hannoversche Volksbank">
                  Hannoversche Volksbank
                </option>
                <option value="Hanseatic Bank">Hanseatic Bank</option>
                <option value="Harzer Volksbank eG">Harzer Volksbank eG</option>
                <option value="Harzsparkasse">Harzsparkasse</option>
                <option value="Haus und Wohnen-Bank">
                  Haus und Wohnen-Bank
                </option>
                <option value="Heidelberger VoBa">Heidelberger VoBa</option>
                <option value="Heidenheimer VoBa">Heidenheimer VoBa</option>
                <option value="Herner Sparkasse">Herner Sparkasse</option>
                <option value="HypoVereinsbank">HypoVereinsbank</option>
                <option value="IB.SH">IB.SH</option>
                <option value="ING">ING</option>
                <option value="Ihre Bank">Ihre Bank</option>
                <option value="KD-Bank">KD-Bank</option>
                <option value="KSK Ahrweiler">KSK Ahrweiler</option>
                <option value="KSK Anhalt-Bitterfeld">
                  KSK Anhalt-Bitterfeld
                </option>
                <option value="KSK Bautzen">KSK Bautzen</option>
                <option value="KSK Bersenbrück">KSK Bersenbrück</option>
                <option value="KSK Biberach">KSK Biberach</option>
                <option value="KSK Böblingen">KSK Böblingen</option>
                <option value="KSK Börde">KSK Börde</option>
                <option value="KSK Diepholz">KSK Diepholz</option>
                <option value="KSK Döbeln">KSK Döbeln</option>
                <option value="KSK Düsseldorf">KSK Düsseldorf</option>
                <option value="KSK Eichsfeld">KSK Eichsfeld</option>
                <option value="KSK Erding-Dorfen">KSK Erding-Dorfen</option>
                <option value="KSK Esslingen-Nürtingen">
                  KSK Esslingen-Nürtingen
                </option>
                <option value="KSK Euskirchen">KSK Euskirchen</option>
                <option value="KSK Freudenstadt">KSK Freudenstadt</option>
                <option value="KSK Gelnhausen">KSK Gelnhausen</option>
                <option value="KSK Grafschaft Bentheim zu Nordhorn">
                  KSK Grafschaft Bentheim zu Nordhorn
                </option>
                <option value="KSK Groß-Gerau">KSK Groß-Gerau</option>
                <option value="KSK Göppingen">KSK Göppingen</option>
                <option value="KSK Halle (Westf.)">KSK Halle (Westf.)</option>
                <option value="KSK Heidenheim">KSK Heidenheim</option>
                <option value="KSK Heilbronn">KSK Heilbronn</option>
                <option value="KSK Heinsberg">KSK Heinsberg</option>
                <option value="KSK Herzogtum Lauenburg">
                  KSK Herzogtum Lauenburg
                </option>
                <option value="KSK Kelheim">KSK Kelheim</option>
                <option value="KSK Kusel">KSK Kusel</option>
                <option value="KSK Köln">KSK Köln</option>
                <option value="KSK Limburg">KSK Limburg</option>
                <option value="KSK Ludwigsburg">KSK Ludwigsburg</option>
                <option value="KSK Mayen">KSK Mayen</option>
                <option value="KSK Melle">KSK Melle</option>
                <option value="KSK Miesbach-Tegernsee">
                  KSK Miesbach-Tegernsee
                </option>
                <option value="KSK München Starnberg Ebersberg">
                  KSK München Starnberg Ebersberg
                </option>
                <option value="KSK Nordhausen">KSK Nordhausen</option>
                <option value="KSK Ravensburg">KSK Ravensburg</option>
                <option value="KSK Reutlingen">KSK Reutlingen</option>
                <option value="KSK Rhein-Hunsrück">KSK Rhein-Hunsrück</option>
                <option value="KSK Saale-Orla">KSK Saale-Orla</option>
                <option value="KSK Saalfeld-Rudolstadt">
                  KSK Saalfeld-Rudolstadt
                </option>
                <option value="KSK Saarlouis">KSK Saarlouis</option>
                <option value="KSK Saarpfalz">KSK Saarpfalz</option>
                <option value="KSK Schwalm-Eder">KSK Schwalm-Eder</option>
                <option value="KSK Soltau">KSK Soltau</option>
                <option value="KSK St. Wendel">KSK St. Wendel</option>
                <option value="KSK St. Wendel Vermittlerprodukt">
                  KSK St. Wendel Vermittlerprodukt
                </option>
                <option value="KSK Stade">KSK Stade</option>
                <option value="KSK Steinfurt">KSK Steinfurt</option>
                <option value="KSK Stendal">KSK Stendal</option>
                <option value="KSK Syke">KSK Syke</option>
                <option value="KSK Traunstein-Trostberg">
                  KSK Traunstein-Trostberg
                </option>
                <option value="KSK Tuttlingen">KSK Tuttlingen</option>
                <option value="KSK Tübingen">KSK Tübingen</option>
                <option value="KSK Verden">KSK Verden</option>
                <option value="KSK Vulkaneifel">KSK Vulkaneifel</option>
                <option value="KSK Waiblingen">KSK Waiblingen</option>
                <option value="KSK Walsrode">KSK Walsrode</option>
                <option value="KSK Wiedenbrück">KSK Wiedenbrück</option>
                <option value="Kasseler Spk">Kasseler Spk</option>
                <option value="KfW">KfW</option>
                <option value="Kieler Volksbank eG">Kieler Volksbank eG</option>
                <option value="Kyffhäusersparkasse">Kyffhäusersparkasse</option>
                <option value="L-Bank">L-Bank</option>
                <option value="LBS - Annuitätendarlehen">
                  LBS - Annuitätendarlehen
                </option>
                <option value="LBS Bayern Bausparen">
                  LBS Bayern Bausparen
                </option>
                <option value="LBS Hessen-Thüringen">
                  LBS Hessen-Thüringen
                </option>
                <option value="LBS NordWest">LBS NordWest</option>
                <option value="LBS Nord_West">LBS Nord_West</option>
                <option value="LBS Ost">LBS Ost</option>
                <option value="LBS Saar">LBS Saar</option>
                <option value="LBS Schleswig-Holstein-Hamburg AG">
                  LBS Schleswig-Holstein-Hamburg AG
                </option>
                <option value="LBS Süd (Marktgebiet Bayern)">
                  LBS Süd (Marktgebiet Bayern)
                </option>
                <option value="LBS Süd (Marktgebiet Bayern) Vertrieb">
                  LBS Süd (Marktgebiet Bayern) Vertrieb
                </option>
                <option value="LBS Süd (Marktgebiet Südwest)">
                  LBS Süd (Marktgebiet Südwest)
                </option>
                <option value="Landessparkasse zu Oldenburg">
                  Landessparkasse zu Oldenburg
                </option>
                <option value="Leipziger Volksbank">Leipziger Volksbank</option>
                <option value="MHB">MHB</option>
                <option value="MHB Kombination">MHB Kombination</option>
                <option value="MHB Verbund">MHB Verbund</option>
                <option value="Mainzer Volksbank">Mainzer Volksbank</option>
                <option value="Meine VVB">Meine VVB</option>
                <option value="Merkur Privatbank">Merkur Privatbank</option>
                <option value="Mittelbrandenb. Spk">Mittelbrandenb. Spk</option>
                <option value="Mittelbrandenb. Spk Test">
                  Mittelbrandenb. Spk Test
                </option>
                <option value="Mittelbrdbg. Spk stationär">
                  Mittelbrdbg. Spk stationär
                </option>
                <option value="Muster-Ratenschutzversicherung">
                  Muster-Ratenschutzversicherung
                </option>
                <option value="Muster-Sparkasse">Muster-Sparkasse</option>
                <option value="Musterbank">Musterbank</option>
                <option value="Mustersparkasse 2 Test">
                  Mustersparkasse 2 Test
                </option>
                <option value="Mustersparkasse 3 Test">
                  Mustersparkasse 3 Test
                </option>
                <option value="Mustersparkasse 4 Test">
                  Mustersparkasse 4 Test
                </option>
                <option value="Märkische Bank">Märkische Bank</option>
                <option value="Münchener Verein">Münchener Verein</option>
                <option value="Münchner Bank">Münchner Bank</option>
                <option value="Müritz-Sparkasse">Müritz-Sparkasse</option>
                <option value="NISPA">NISPA</option>
                <option value="NRW.BANK">NRW.BANK</option>
                <option value="Naspa">Naspa</option>
                <option value="Nord-Ostsee Sparkasse">
                  Nord-Ostsee Sparkasse
                </option>
                <option value="Nordthüringer VoBa">Nordthüringer VoBa</option>
                <option value="NÄV">NÄV</option>
                <option value="OLB">OLB</option>
                <option value="OSD - stationär">OSD - stationär</option>
                <option value="Oldenburger Volksbank eG">
                  Oldenburger Volksbank eG
                </option>
                <option value="Ostfriesische Volksbank">
                  Ostfriesische Volksbank
                </option>
                <option value="OstseeSparkasse Rostock">
                  OstseeSparkasse Rostock
                </option>
                <option value="Ostsächsische Sparkasse Dresden">
                  Ostsächsische Sparkasse Dresden
                </option>
                <option value="PAX-Bank">PAX-Bank</option>
                <option value="PSD Bank Karlsruhe-Neustadt">
                  PSD Bank Karlsruhe-Neustadt
                </option>
                <option value="PSD Bank Kiel">PSD Bank Kiel</option>
                <option value="PSD Bank Kiel Eigenvertrieb">
                  PSD Bank Kiel Eigenvertrieb
                </option>
                <option value="PSD Bank Nord">PSD Bank Nord</option>
                <option value="PSD Bank RheinNeckarSaar">
                  PSD Bank RheinNeckarSaar
                </option>
                <option value="PSD Berlin Brandenburg">
                  PSD Berlin Brandenburg
                </option>
                <option value="PSD Braunschweig">PSD Braunschweig</option>
                <option value="PSD Hannover">PSD Hannover</option>
                <option value="PSD Hessen-Thüringen">
                  PSD Hessen-Thüringen
                </option>
                <option value="PSD Karlsruhe-Neustadt">
                  PSD Karlsruhe-Neustadt
                </option>
                <option value="PSD Kiel">PSD Kiel</option>
                <option value="PSD Koblenz">PSD Koblenz</option>
                <option value="PSD Musterbank">PSD Musterbank</option>
                <option value="PSD München">PSD München</option>
                <option value="PSD Nord">PSD Nord</option>
                <option value="PSD Rhein-Ruhr">PSD Rhein-Ruhr</option>
                <option value="PSD RheinNeckarSaar">PSD RheinNeckarSaar</option>
                <option value="PSD Testbank">PSD Testbank</option>
                <option value="PSD West">PSD West</option>
                <option value="Pilotproduktanbieter">
                  Pilotproduktanbieter
                </option>
                <option value="ProTect">ProTect</option>
                <option value="ProloSmart Bank">ProloSmart Bank</option>
                <option value="Provinzial NW">Provinzial NW</option>
                <option value="Provinzial RL Verbundkombinatorik">
                  Provinzial RL Verbundkombinatorik
                </option>
                <option value="Provinzial Rheinland">
                  Provinzial Rheinland
                </option>
                <option value="Qlick Baufinanzierung">
                  Qlick Baufinanzierung
                </option>
                <option value="R+V">R+V</option>
                <option value="R+V Kombination">R+V Kombination</option>
                <option value="R+V Test">R+V Test</option>
                <option value="RB Augsburger Land West">
                  RB Augsburger Land West
                </option>
                <option value="RB Hohenloher Land eG">
                  RB Hohenloher Land eG
                </option>
                <option value="RB Knobl.-Bibertgrund">
                  RB Knobl.-Bibertgrund
                </option>
                <option value="RB Neumarkt i.d.OPf">RB Neumarkt i.d.OPf</option>
                <option value="RB Werratal-Landeck eG">
                  RB Werratal-Landeck eG
                </option>
                <option value="RB Wittelsbacher Land eG">
                  RB Wittelsbacher Land eG
                </option>
                <option value="RB im Kreis Calw">RB im Kreis Calw</option>
                <option value="RV Aschaffenburg">RV Aschaffenburg</option>
                <option value="RVB Fresena">RVB Fresena</option>
                <option value="RVB Oder-Spree eG">RVB Oder-Spree eG</option>
                <option value="RVB Varel-Nordenham eG">
                  RVB Varel-Nordenham eG
                </option>
                <option value="RVB eG Aurich">RVB eG Aurich</option>
                <option value="RaiBa Baunatal">RaiBa Baunatal</option>
                <option value="RaiBa HessenNord">RaiBa HessenNord</option>
                <option value="RaiBa Lauenburg">RaiBa Lauenburg</option>
                <option value="Raiba Aschberg eG">Raiba Aschberg eG</option>
                <option value="Raiba Eifel">Raiba Eifel</option>
                <option value="Raiba Ems-Vechte eG">Raiba Ems-Vechte eG</option>
                <option value="Raiba Kaiserstuhl eG">
                  Raiba Kaiserstuhl eG
                </option>
                <option value="Raiba Kempten-Oberallgäu eG">
                  Raiba Kempten-Oberallgäu eG
                </option>
                <option value="Raiba Kirchweihtal eG">
                  Raiba Kirchweihtal eG
                </option>
                <option value="Raiba Kreis Kelheim">Raiba Kreis Kelheim</option>
                <option value="Raiba Leezen">Raiba Leezen</option>
                <option value="Raiba München Süd">Raiba München Süd</option>
                <option value="Raiba Nüdlingen eG">Raiba Nüdlingen eG</option>
                <option value="Raiba Obermain Nord eG">
                  Raiba Obermain Nord eG
                </option>
                <option value="Raiba Oberpfalz Süd">Raiba Oberpfalz Süd</option>
                <option value="Raiba Ortenburg-Kirchberg v.W. eG">
                  Raiba Ortenburg-Kirchberg v.W. eG
                </option>
                <option value="Raiba Plankstetten">Raiba Plankstetten</option>
                <option value="Raiba Straubing">Raiba Straubing</option>
                <option value="Raiba Südstormarn Mölln eG">
                  Raiba Südstormarn Mölln eG
                </option>
                <option value="Raiba Thannhausen eG">
                  Raiba Thannhausen eG
                </option>
                <option value="Raiba Wesermarsch-Süd eG">
                  Raiba Wesermarsch-Süd eG
                </option>
                <option value="Raiba Westkreis Fürstenfeldbruck">
                  Raiba Westkreis Fürstenfeldbruck
                </option>
                <option value="Raiba im Donautal eG">
                  Raiba im Donautal eG
                </option>
                <option value="Raiba im Fuldaer Land">
                  Raiba im Fuldaer Land
                </option>
                <option value="Raiba im Nürnberger Land">
                  Raiba im Nürnberger Land
                </option>
                <option value="RaibaLandshuterLand">RaibaLandshuterLand</option>
                <option value="Raiffeisen - meine Bank">
                  Raiffeisen - meine Bank
                </option>
                <option value="Raiffeisen-Volksbank Haßberge eG">
                  Raiffeisen-Volksbank Haßberge eG
                </option>
                <option value="Raiffeisenbank Bad Windsheim">
                  Raiffeisenbank Bad Windsheim
                </option>
                <option value="Raiffeisenbank Geiselhöring-Pfaffenberg">
                  Raiffeisenbank Geiselhöring-Pfaffenberg
                </option>
                <option value="Raiffeisenbank Isar-Loisachtal">
                  Raiffeisenbank Isar-Loisachtal
                </option>
                <option value="Raiffeisenbank Schwaben Mitte eG">
                  Raiffeisenbank Schwaben Mitte eG
                </option>
                <option value="Raiffeisenbank im Oberland eG">
                  Raiffeisenbank im Oberland eG
                </option>
                <option value="Rheingauer Volksbank">
                  Rheingauer Volksbank
                </option>
                <option value="Rheinhessen Spk">Rheinhessen Spk</option>
                <option value="Rhön-Rennsteig Sparkasse">
                  Rhön-Rennsteig Sparkasse
                </option>
                <option value="SAB">SAB</option>
                <option value="SEB Luxemburg">SEB Luxemburg</option>
                <option value="SKB Rheinstetten">SKB Rheinstetten</option>
                <option value="SKG">SKG</option>
                <option value="SPREEWALDBANK">SPREEWALDBANK</option>
                <option value="SSK Augsburg">SSK Augsburg</option>
                <option value="SSK Blomberg">SSK Blomberg</option>
                <option value="SSK Bocholt">SSK Bocholt</option>
                <option value="SSK Burgdorf">SSK Burgdorf</option>
                <option value="SSK Cuxhaven">SSK Cuxhaven</option>
                <option value="SSK Delbrück">SSK Delbrück</option>
                <option value="SSK Dessau">SSK Dessau</option>
                <option value="SSK Düsseldorf">SSK Düsseldorf</option>
                <option value="SSK Grebenstein">SSK Grebenstein</option>
                <option value="SSK Haan">SSK Haan</option>
                <option value="SSK Haltern am See">SSK Haltern am See</option>
                <option value="SSK Lengerich">SSK Lengerich</option>
                <option value="SSK Mönchengladbach">SSK Mönchengladbach</option>
                <option value="SSK München">SSK München</option>
                <option value="SSK Oberhausen">SSK Oberhausen</option>
                <option value="SSK Rahden">SSK Rahden</option>
                <option value="SSK Remscheid">SSK Remscheid</option>
                <option value="SSK Solingen">SSK Solingen</option>
                <option value="SSK Wedel">SSK Wedel</option>
                <option value="SSK Wermelskirchen">SSK Wermelskirchen</option>
                <option value="SSK Wuppertal">SSK Wuppertal</option>
                <option value="SV SparkassenVersicherung">
                  SV SparkassenVersicherung
                </option>
                <option value="SV SparkassenVersicherung SA">
                  SV SparkassenVersicherung SA
                </option>
                <option value="Saalesparkasse">Saalesparkasse</option>
                <option value="Sabadell">Sabadell</option>
                <option value="Salzlandsparkasse">Salzlandsparkasse</option>
                <option value="Salzlandsparkasse Eigenvertrieb">
                  Salzlandsparkasse Eigenvertrieb
                </option>
                <option value="Santander">Santander</option>
                <option value="Santander - externe Vertriebe">
                  Santander - externe Vertriebe
                </option>
                <option value="Santander Central Hispano">
                  Santander Central Hispano
                </option>
                <option value="Signal Iduna">Signal Iduna</option>
                <option value="Sofortzusage-Bank">Sofortzusage-Bank</option>
                <option value="Sparda Augsburg">Sparda Augsburg</option>
                <option value="Sparda Augsburg Eigenvertrieb">
                  Sparda Augsburg Eigenvertrieb
                </option>
                <option value="Sparda Baden-Württemberg">
                  Sparda Baden-Württemberg
                </option>
                <option value="Sparda Berlin">Sparda Berlin</option>
                <option value="Sparda Hamburg">Sparda Hamburg</option>
                <option value="Sparda Hannover">Sparda Hannover</option>
                <option value="Sparda Hessen">Sparda Hessen</option>
                <option value="Sparda Hessen Filiale">
                  Sparda Hessen Filiale
                </option>
                <option value="Sparda München">Sparda München</option>
                <option value="Sparda München Plattform">
                  Sparda München Plattform
                </option>
                <option value="Sparda Münster">Sparda Münster</option>
                <option value="Sparda Nürnberg">Sparda Nürnberg</option>
                <option value="Sparda Nürnberg Filiale">
                  Sparda Nürnberg Filiale
                </option>
                <option value="Sparda Ostbayern">Sparda Ostbayern</option>
                <option value="Sparda Südwest">Sparda Südwest</option>
                <option value="Sparda Test">Sparda Test</option>
                <option value="Sparda West Digital">Sparda West Digital</option>
                <option value="Sparda West Filiale">Sparda West Filiale</option>
                <option value="Sparda-Bank Berlin eG">
                  Sparda-Bank Berlin eG
                </option>
                <option value="Sparda-Bank Hessen eG">
                  Sparda-Bank Hessen eG
                </option>
                <option value="Sparda-Bank München">Sparda-Bank München</option>
                <option value="Sparda-Bank München eG">
                  Sparda-Bank München eG
                </option>
                <option value="Sparkasse Ostprignitz-Ruppin">
                  Sparkasse Ostprignitz-Ruppin
                </option>
                <option value="Spk Aachen">Spk Aachen</option>
                <option value="Spk Aichach-Schrobenhausen">
                  Spk Aichach-Schrobenhausen
                </option>
                <option value="Spk Allgäu">Spk Allgäu</option>
                <option value="Spk Altenburger Land">
                  Spk Altenburger Land
                </option>
                <option value="Spk Altmark West">Spk Altmark West</option>
                <option value="Spk Altötting-Mühldorf">
                  Spk Altötting-Mühldorf
                </option>
                <option value="Spk Amberg-Sulzbach">Spk Amberg-Sulzbach</option>
                <option value="Spk Ansbach">Spk Ansbach</option>
                <option value="Spk Arnsberg-Sundern">
                  Spk Arnsberg-Sundern
                </option>
                <option value="Spk Arnstadt-Ilmenau">
                  Spk Arnstadt-Ilmenau
                </option>
                <option value="Spk Aschaffenburg-Alzenau">
                  Spk Aschaffenburg-Alzenau
                </option>
                <option value="Spk Attendorn Lennestadt Kirchhundem">
                  Spk Attendorn Lennestadt Kirchhundem
                </option>
                <option value="Spk Aurich-Norden">Spk Aurich-Norden</option>
                <option value="Spk Bad Hersfeld-Rotenburg">
                  Spk Bad Hersfeld-Rotenburg
                </option>
                <option value="Spk Bad Kissingen">Spk Bad Kissingen</option>
                <option value="Spk Bad Neustadt a. d. Saale">
                  Spk Bad Neustadt a. d. Saale
                </option>
                <option value="Spk Bad Oeynhausen - Porta Westfalica">
                  Spk Bad Oeynhausen - Porta Westfalica
                </option>
                <option value="Spk Bad Tölz-Wolfratshausen">
                  Spk Bad Tölz-Wolfratshausen
                </option>
                <option value="Spk Baden-Baden Gaggenau">
                  Spk Baden-Baden Gaggenau
                </option>
                <option value="Spk Bamberg">Spk Bamberg</option>
                <option value="Spk Barnim">Spk Barnim</option>
                <option value="Spk Bayreuth">Spk Bayreuth</option>
                <option value="Spk Beckum-Wadersloh">
                  Spk Beckum-Wadersloh
                </option>
                <option value="Spk Bensheim">Spk Bensheim</option>
                <option value="Spk Bergkamen-Bönen">Spk Bergkamen-Bönen</option>
                <option value="Spk Bielefeld">Spk Bielefeld</option>
                <option value="Spk Bochum">Spk Bochum</option>
                <option value="Spk Bodensee">Spk Bodensee</option>
                <option value="Spk Bodensee Baufinanzierung">
                  Spk Bodensee Baufinanzierung
                </option>
                <option value="Spk Bottrop">Spk Bottrop</option>
                <option value="Spk Bremen">Spk Bremen</option>
                <option value="Spk Burbach-Neunkirchen">
                  Spk Burbach-Neunkirchen
                </option>
                <option value="Spk Burgenlandkreis">Spk Burgenlandkreis</option>
                <option value="Spk Bühl">Spk Bühl</option>
                <option value="Spk Celle">Spk Celle</option>
                <option value="Spk Celle-Gifhorn-Wolfsburg">
                  Spk Celle-Gifhorn-Wolfsburg
                </option>
                <option value="Spk Chemnitz">Spk Chemnitz</option>
                <option value="Spk Coburg-Lichtenfels">
                  Spk Coburg-Lichtenfels
                </option>
                <option value="Spk Darmstadt">Spk Darmstadt</option>
                <option value="Spk Deggendorf">Spk Deggendorf</option>
                <option value="Spk Dieburg">Spk Dieburg</option>
                <option value="Spk Dillenburg">Spk Dillenburg</option>
                <option value="Spk Dillingen-Nördlingen">
                  Spk Dillingen-Nördlingen
                </option>
                <option value="Spk Donauwörth">Spk Donauwörth</option>
                <option value="Spk Donnersberg">Spk Donnersberg</option>
                <option value="Spk Dortmund">Spk Dortmund</option>
                <option value="Spk Duisburg">Spk Duisburg</option>
                <option value="Spk Düren">Spk Düren</option>
                <option value="Spk Einbeck">Spk Einbeck</option>
                <option value="Spk Elbe-Elster">Spk Elbe-Elster</option>
                <option value="Spk Elmshorn">Spk Elmshorn</option>
                <option value="Spk Emden">Spk Emden</option>
                <option value="Spk Emsdetten-Ochtrup">
                  Spk Emsdetten-Ochtrup
                </option>
                <option value="Spk Emsland">Spk Emsland</option>
                <option value="Spk Ennepetal-Breckerfeld">
                  Spk Ennepetal-Breckerfeld
                </option>
                <option value="Spk Erlangen Höchstadt Herzogenaurach">
                  Spk Erlangen Höchstadt Herzogenaurach
                </option>
                <option value="Spk Essen">Spk Essen</option>
                <option value="Spk Finnentrop">Spk Finnentrop</option>
                <option value="Spk Forchheim">Spk Forchheim</option>
                <option value="Spk Freiburg - Nördlicher Breisgau">
                  Spk Freiburg - Nördlicher Breisgau
                </option>
                <option value="Spk Freising Moosburg">
                  Spk Freising Moosburg
                </option>
                <option value="Spk Freyung-Grafenau">
                  Spk Freyung-Grafenau
                </option>
                <option value="Spk Fulda">Spk Fulda</option>
                <option value="Spk Fürstenfeldbruck">
                  Spk Fürstenfeldbruck
                </option>
                <option value="Spk Fürth">Spk Fürth</option>
                <option value="Spk Gelsenkirchen">Spk Gelsenkirchen</option>
                <option value="Spk Gera-Greiz">Spk Gera-Greiz</option>
                <option value="Spk Geseke">Spk Geseke</option>
                <option value="Spk Gießen">Spk Gießen</option>
                <option value="Spk Gladbeck">Spk Gladbeck</option>
                <option value="Spk Gummersbach">Spk Gummersbach</option>
                <option value="Spk Günzburg-Krumbach">
                  Spk Günzburg-Krumbach
                </option>
                <option value="Spk Gütersloh-Rietberg-Versmold">
                  Spk Gütersloh-Rietberg-Versmold
                </option>
                <option value="Spk Hameln-Weserbergland">
                  Spk Hameln-Weserbergland
                </option>
                <option value="Spk Hamm">Spk Hamm</option>
                <option value="Spk Hanau">Spk Hanau</option>
                <option value="Spk Hanauerland">Spk Hanauerland</option>
                <option value="Spk Hannover">Spk Hannover</option>
                <option value="Spk Harburg-Buxtehude">
                  Spk Harburg-Buxtehude
                </option>
                <option value="Spk Hegau-Bodensee">Spk Hegau-Bodensee</option>
                <option value="Spk Heidelberg">Spk Heidelberg</option>
                <option value="Spk Hellweg-Lippe">Spk Hellweg-Lippe</option>
                <option value="Spk Herford">Spk Herford</option>
                <option value="Spk Hilden-Ratingen-Velbert">
                  Spk Hilden-Ratingen-Velbert
                </option>
                <option value="Spk Hildesheim Goslar Peine">
                  Spk Hildesheim Goslar Peine
                </option>
                <option value="Spk Hochfranken">Spk Hochfranken</option>
                <option value="Spk Hochrhein">Spk Hochrhein</option>
                <option value="Spk Hochsauerland">Spk Hochsauerland</option>
                <option value="Spk Hochschwarzwald">Spk Hochschwarzwald</option>
                <option value="Spk Holstein">Spk Holstein</option>
                <option value="Spk Höxter">Spk Höxter</option>
                <option value="Spk Ingolstadt Eichstätt">
                  Spk Ingolstadt Eichstätt
                </option>
                <option value="Spk Iserlohn">Spk Iserlohn</option>
                <option value="Spk Jena-Saale-Holzland">
                  Spk Jena-Saale-Holzland
                </option>
                <option value="Spk Jerichower Land">Spk Jerichower Land</option>
                <option value="Spk Kaiserslautern">Spk Kaiserslautern</option>
                <option value="Spk Karlsruhe">Spk Karlsruhe</option>
                <option value="Spk Kinzigtal">Spk Kinzigtal</option>
                <option value="Spk Kraichgau">Spk Kraichgau</option>
                <option value="Spk Krefeld">Spk Krefeld</option>
                <option value="Spk Kulmbach-Kronach">
                  Spk Kulmbach-Kronach
                </option>
                <option value="Spk Köln Bonn">Spk Köln Bonn</option>
                <option value="Spk Landsberg-Dießen">
                  Spk Landsberg-Dießen
                </option>
                <option value="Spk Landshut">Spk Landshut</option>
                <option value="Spk Langen-Seligenstadt">
                  Spk Langen-Seligenstadt
                </option>
                <option value="Spk Laubach-Hungen">Spk Laubach-Hungen</option>
                <option value="Spk LeerWittmund">Spk LeerWittmund</option>
                <option value="Spk Leipzig">Spk Leipzig</option>
                <option value="Spk Lemgo">Spk Lemgo</option>
                <option value="Spk Leverkusen">Spk Leverkusen</option>
                <option value="Spk Lippstadt">Spk Lippstadt</option>
                <option value="Spk Lörrach-Rheinfelden">
                  Spk Lörrach-Rheinfelden
                </option>
                <option value="Spk Lübeck">Spk Lübeck</option>
                <option value="Spk Lüdenscheid">Spk Lüdenscheid</option>
                <option value="Spk Lüneburg">Spk Lüneburg</option>
                <option value="Spk MagdeBurg">Spk MagdeBurg</option>
                <option value="Spk Mainfranken-Würzburg">
                  Spk Mainfranken-Würzburg
                </option>
                <option value="Spk Mainz">Spk Mainz</option>
                <option value="Spk Mansfeld-Südharz">
                  Spk Mansfeld-Südharz
                </option>
                <option value="Spk Marburg-Biedenkopf">
                  Spk Marburg-Biedenkopf
                </option>
                <option value="Spk Markgräflerland">Spk Markgräflerland</option>
                <option value="Spk Mecklenburg-Nordwest">
                  Spk Mecklenburg-Nordwest
                </option>
                <option value="Spk Mecklenburg-Schwerin">
                  Spk Mecklenburg-Schwerin
                </option>
                <option value="Spk Mecklenburg-Strelitz">
                  Spk Mecklenburg-Strelitz
                </option>
                <option value="Spk Meißen">Spk Meißen</option>
                <option value="Spk Miltenberg-Obernburg">
                  Spk Miltenberg-Obernburg
                </option>
                <option value="Spk Minden-Lübbecke">Spk Minden-Lübbecke</option>
                <option value="Spk Mittelfranken-Süd">
                  Spk Mittelfranken-Süd
                </option>
                <option value="Spk Mittelholstein AG">
                  Spk Mittelholstein AG
                </option>
                <option value="Spk Mittelmosel - EMH">
                  Spk Mittelmosel - EMH
                </option>
                <option value="Spk Mittelsachsen">Spk Mittelsachsen</option>
                <option value="Spk Mittelthüringen">Spk Mittelthüringen</option>
                <option value="Spk Mitten im Sauerland">
                  Spk Mitten im Sauerland
                </option>
                <option value="Spk Moosburg">Spk Moosburg</option>
                <option value="Spk Muldental">Spk Muldental</option>
                <option value="Spk Märkisch-Oderland">
                  Spk Märkisch-Oderland
                </option>
                <option value="Spk Märkisches Sauerland">
                  Spk Märkisches Sauerland
                </option>
                <option value="Spk Mülheim an der Ruhr">
                  Spk Mülheim an der Ruhr
                </option>
                <option value="Spk Münsterland Ost">Spk Münsterland Ost</option>
                <option value="Spk Neckartal-Odenwald">
                  Spk Neckartal-Odenwald
                </option>
                <option value="Spk Neu-Ulm - Illertissen">
                  Spk Neu-Ulm - Illertissen
                </option>
                <option value="Spk Neubrandenburg-Demmin">
                  Spk Neubrandenburg-Demmin
                </option>
                <option value="Spk Neuburg-Rain">Spk Neuburg-Rain</option>
                <option value="Spk Neumarkt-Parsberg">
                  Spk Neumarkt-Parsberg
                </option>
                <option value="Spk Neunkirchen">Spk Neunkirchen</option>
                <option value="Spk Neuss">Spk Neuss</option>
                <option value="Spk Neuwied">Spk Neuwied</option>
                <option value="Spk Niederbayern-Mitte">
                  Spk Niederbayern-Mitte
                </option>
                <option value="Spk Niederlausitz">Spk Niederlausitz</option>
                <option value="Spk Nienburg">Spk Nienburg</option>
                <option value="Spk Nürnberg">Spk Nürnberg</option>
                <option value="Spk Oberhessen">Spk Oberhessen</option>
                <option value="Spk Oberland">Spk Oberland</option>
                <option value="Spk Oberlausitz-Niederschlesien">
                  Spk Oberlausitz-Niederschlesien
                </option>
                <option value="Spk Oberpfalz Nord">Spk Oberpfalz Nord</option>
                <option value="Spk Oder-Spree">Spk Oder-Spree</option>
                <option value="Spk Offenbach a.M.">Spk Offenbach a.M.</option>
                <option value="Spk Offenburg/ Ortenau">
                  Spk Offenburg/ Ortenau
                </option>
                <option value="Spk Olpe-Drolshagen-Wenden">
                  Spk Olpe-Drolshagen-Wenden
                </option>
                <option value="Spk Osnabrück">Spk Osnabrück</option>
                <option value="Spk Osterode">Spk Osterode</option>
                <option value="Spk Paderborn-Detmold-Höxter">
                  Spk Paderborn-Detmold-Höxter
                </option>
                <option value="Spk Parchim-Lübz">Spk Parchim-Lübz</option>
                <option value="Spk Passau">Spk Passau</option>
                <option value="Spk Pfaffenhofen">Spk Pfaffenhofen</option>
                <option value="Spk Pforzheim-Calw">Spk Pforzheim-Calw</option>
                <option value="Spk Radevormwald-Hückeswagen">
                  Spk Radevormwald-Hückeswagen
                </option>
                <option value="Spk Rastatt-Gernsbach">
                  Spk Rastatt-Gernsbach
                </option>
                <option value="Spk Regensburg">Spk Regensburg</option>
                <option value="Spk Rhein-Haardt">Spk Rhein-Haardt</option>
                <option value="Spk Rhein-Maas">Spk Rhein-Maas</option>
                <option value="Spk Rhein-Nahe">Spk Rhein-Nahe</option>
                <option value="Spk Rhein-Neckar-Nord">
                  Spk Rhein-Neckar-Nord
                </option>
                <option value="Spk Rosenheim Bad Aibling">
                  Spk Rosenheim Bad Aibling
                </option>
                <option value="Spk Rotenburg Osterholz">
                  Spk Rotenburg Osterholz
                </option>
                <option value="Spk Rottal-Inn">Spk Rottal-Inn</option>
                <option value="Spk Saarbrücken">Spk Saarbrücken</option>
                <option value="Spk Salem-Heiligenberg">
                  Spk Salem-Heiligenberg
                </option>
                <option value="Spk Schaumburg">Spk Schaumburg</option>
                <option value="Spk Scheeßel">Spk Scheeßel</option>
                <option value="Spk Schwaben-Bodensee">
                  Spk Schwaben-Bodensee
                </option>
                <option value="Spk Schwarzwald-Baar">
                  Spk Schwarzwald-Baar
                </option>
                <option value="Spk Schweinfurt-Haßberge">
                  Spk Schweinfurt-Haßberge
                </option>
                <option value="Spk Schwelm-Sprockhövel">
                  Spk Schwelm-Sprockhövel
                </option>
                <option value="Spk Schwerte">Spk Schwerte</option>
                <option value="Spk Siegen">Spk Siegen</option>
                <option value="Spk Spree-Neiße">Spk Spree-Neiße</option>
                <option value="Spk St. Blasien">Spk St. Blasien</option>
                <option value="Spk Stade-Altes Land">
                  Spk Stade-Altes Land
                </option>
                <option value="Spk Starkenburg">Spk Starkenburg</option>
                <option value="Spk Südholstein">Spk Südholstein</option>
                <option value="Spk Südholstein Eigenvertrieb">
                  Spk Südholstein Eigenvertrieb
                </option>
                <option value="Spk Südpfalz">Spk Südpfalz</option>
                <option value="Spk Tauberfranken">Spk Tauberfranken</option>
                <option value="Spk Uckermark">Spk Uckermark</option>
                <option value="Spk Uecker-Randow">Spk Uecker-Randow</option>
                <option value="Spk Uelzen Lüchow-Dannenberg">
                  Spk Uelzen Lüchow-Dannenberg
                </option>
                <option value="Spk Ulm">Spk Ulm</option>
                <option value="Spk Unna-Kamen">Spk Unna-Kamen</option>
                <option value="Spk Unstrut-Hainich">Spk Unstrut-Hainich</option>
                <option value="Spk Vest-Recklinghausen">
                  Spk Vest-Recklinghausen
                </option>
                <option value="Spk Vogtland">Spk Vogtland</option>
                <option value="Spk Vorderpfalz">Spk Vorderpfalz</option>
                <option value="Spk Vorpommern">Spk Vorpommern</option>
                <option value="Spk Waldeck-Frankenberg">
                  Spk Waldeck-Frankenberg
                </option>
                <option value="Spk Werra-Meißner">Spk Werra-Meißner</option>
                <option value="Spk Westerwald-Sieg">Spk Westerwald-Sieg</option>
                <option value="Spk Westholstein">Spk Westholstein</option>
                <option value="Spk Westmünsterland">Spk Westmünsterland</option>
                <option value="Spk Wilhelmshaven">Spk Wilhelmshaven</option>
                <option value="Spk Witten">Spk Witten</option>
                <option value="Spk Wittenberg">Spk Wittenberg</option>
                <option value="Spk Wittgenstein">Spk Wittgenstein</option>
                <option value="Spk Zwickau">Spk Zwickau</option>
                <option value="Spk am Niederrhein">Spk am Niederrhein</option>
                <option value="Spk an Ennepe und Ruhr">
                  Spk an Ennepe und Ruhr
                </option>
                <option value="Spk an Volme und Ruhr">
                  Spk an Volme und Ruhr
                </option>
                <option value="Spk an der Lippe">Spk an der Lippe</option>
                <option value="Spk im Landkreis Cham">
                  Spk im Landkreis Cham
                </option>
                <option value="Spk im Landkreis Schwandorf">
                  Spk im Landkreis Schwandorf
                </option>
                <option value="Starpool Bank">Starpool Bank</option>
                <option value="Steyler Bank">Steyler Bank</option>
                <option value="Südwestbank">Südwestbank</option>
                <option value="Targobank Spanien">Targobank Spanien</option>
                <option value="Taunus Sparkasse">Taunus Sparkasse</option>
                <option value="Test Verbundpartner">Test Verbundpartner</option>
                <option value="Testsparkasse">Testsparkasse</option>
                <option value="VB Bielefeld-Güters.">
                  VB Bielefeld-Güters.
                </option>
                <option value="VB Breisgau-Markgräflerland">
                  VB Breisgau-Markgräflerland
                </option>
                <option value="VB Düsseldorf R">VB Düsseldorf R</option>
                <option value="VB GMHütte-Hagen-Bissendorf">
                  VB GMHütte-Hagen-Bissendorf
                </option>
                <option value="VB Gronau-Ahaus eigen">
                  VB Gronau-Ahaus eigen
                </option>
                <option value="VB Herford-Mindener Land">
                  VB Herford-Mindener Land
                </option>
                <option value="VB Jever">VB Jever</option>
                <option value="VB Kassel Göttingen">VB Kassel Göttingen</option>
                <option value="VB Köln Bonn eG">VB Köln Bonn eG</option>
                <option value="VB Lauterbach-Schl">VB Lauterbach-Schl</option>
                <option value="VB Marl-Recklinghausen eG">
                  VB Marl-Recklinghausen eG
                </option>
                <option value="VB Süd-Emsland">VB Süd-Emsland</option>
                <option value="VB Südmünsterland-Mitte eG">
                  VB Südmünsterland-Mitte eG
                </option>
                <option value="VB Trier">VB Trier</option>
                <option value="VB Viersen">VB Viersen</option>
                <option value="VBRB Bad Kissingen">VBRB Bad Kissingen</option>
                <option value="VR Amberg-Sulzbach eG">
                  VR Amberg-Sulzbach eG
                </option>
                <option value="VR Augsburg-Ostallgäu">
                  VR Augsburg-Ostallgäu
                </option>
                <option value="VR Bamberg-Forchheim ">
                  VR Bamberg-Forchheim{" "}
                </option>
                <option value="VR Bank Bayern Mitte eG">
                  VR Bank Bayern Mitte eG
                </option>
                <option value="VR Bank Bayreuth-Hof">
                  VR Bank Bayreuth-Hof
                </option>
                <option value="VR Bank Dreieich-Offenbach eG">
                  VR Bank Dreieich-Offenbach eG
                </option>
                <option value="VR Bank Fulda eG">VR Bank Fulda eG</option>
                <option value="VR Bank Glauchau eG">VR Bank Glauchau eG</option>
                <option value="VR Bank Isar-Vils">VR Bank Isar-Vils</option>
                <option value="VR Bank Lahn-Dill eG">
                  VR Bank Lahn-Dill eG
                </option>
                <option value="VR Bank Lausitz eG">VR Bank Lausitz eG</option>
                <option value="VR Bank Main-Kinzig">VR Bank Main-Kinzig</option>
                <option value="VR Bank Mecklenburg eG">
                  VR Bank Mecklenburg eG
                </option>
                <option value="VR Bank Meißen Großenhain">
                  VR Bank Meißen Großenhain
                </option>
                <option value="VR Bank Metropolregion Nürnberg eG">
                  VR Bank Metropolregion Nürnberg eG
                </option>
                <option value="VR Bank Mittelhaardt">
                  VR Bank Mittelhaardt
                </option>
                <option value="VR Bank Mittlere Oberpfalz">
                  VR Bank Mittlere Oberpfalz
                </option>
                <option value="VR Bank Monheim">VR Bank Monheim</option>
                <option value="VR Bank München Land">
                  VR Bank München Land
                </option>
                <option value="VR Bank Neuburg-Rain eG">
                  VR Bank Neuburg-Rain eG
                </option>
                <option value="VR Bank Nord eG">VR Bank Nord eG</option>
                <option value="VR Bank NordRhön">VR Bank NordRhön</option>
                <option value="VR Bank Nordeifel">VR Bank Nordeifel</option>
                <option value="VR Bank Ostalb">VR Bank Ostalb</option>
                <option value="VR Bank Ravensburg-Weingarten">
                  VR Bank Ravensburg-Weingarten
                </option>
                <option value="VR Bank Rhein-Neckar">
                  VR Bank Rhein-Neckar
                </option>
                <option value="VR Bank Ried-Überwald">
                  VR Bank Ried-Überwald
                </option>
                <option value="VR Bank Riedlingen-Federsee eG">
                  VR Bank Riedlingen-Federsee eG
                </option>
                <option value="VR Bank Schleswig-Mittelholstein">
                  VR Bank Schleswig-Mittelholstein
                </option>
                <option value="VR Bank Schwäbischer Wald eG">
                  VR Bank Schwäbischer Wald eG
                </option>
                <option value="VR Bank Starnberg-Herrsching-Landsberg">
                  VR Bank Starnberg-Herrsching-Landsberg
                </option>
                <option value="VR Bank Südpfalz eG">VR Bank Südpfalz eG</option>
                <option value="VR Bank Westfalen-Lippe">
                  VR Bank Westfalen-Lippe
                </option>
                <option value="VR Bank Westküste">VR Bank Westküste</option>
                <option value="VR Bank Westmünsterland">
                  VR Bank Westmünsterland
                </option>
                <option value="VR Bank Westthüringen">
                  VR Bank Westthüringen
                </option>
                <option value="VR Bank Würselen">VR Bank Würselen</option>
                <option value="VR Bank im südlichen Franken">
                  VR Bank im südlichen Franken
                </option>
                <option value="VR Bank in Mittelbaden eG">
                  VR Bank in Mittelbaden eG
                </option>
                <option value="VR Dachau">VR Dachau</option>
                <option value="VR GenoBank DonauWald eG">
                  VR GenoBank DonauWald eG
                </option>
                <option value="VR Hessenland">VR Hessenland</option>
                <option value="VR Kitzingen">VR Kitzingen</option>
                <option value="VR Main-Kinzig Vermittler">
                  VR Main-Kinzig Vermittler
                </option>
                <option value="VR Mittelfranken-Mitte">
                  VR Mittelfranken-Mitte
                </option>
                <option value="VR Mittelsachsen">VR Mittelsachsen</option>
                <option value="VR Niederbayern-Oberpfalz">
                  VR Niederbayern-Oberpfalz
                </option>
                <option value="VR Nordoberpfalz eG">VR Nordoberpfalz eG</option>
                <option value="VR Oberfranken Mitte">
                  VR Oberfranken Mitte
                </option>
                <option value="VR PartnerBank eG">VR PartnerBank eG</option>
                <option value="VR RheinAhrEifel">VR RheinAhrEifel</option>
                <option value="VR Uckermark-Randow">VR Uckermark-Randow</option>
                <option value="VR Waldecker Bank">VR Waldecker Bank</option>
                <option value="VR Würzburg">VR Würzburg</option>
                <option value="VR-Bank Bonn Rhein-Sieg">
                  VR-Bank Bonn Rhein-Sieg
                </option>
                <option value="VR-Bank Donau-Mindel eG">
                  VR-Bank Donau-Mindel eG
                </option>
                <option value="VR-Bank Dornstetten-Horb">
                  VR-Bank Dornstetten-Horb
                </option>
                <option value="VR-Bank Ellwangen eG">
                  VR-Bank Ellwangen eG
                </option>
                <option value="VR-Bank Erding eG">VR-Bank Erding eG</option>
                <option value="VR-Bank Fichtelgebirge-Frankenwald ">
                  VR-Bank Fichtelgebirge-Frankenwald{" "}
                </option>
                <option value="VR-Bank Fläming-Elsterland eG">
                  VR-Bank Fläming-Elsterland eG
                </option>
                <option value="VR-Bank Landau-Mengkofen eG">
                  VR-Bank Landau-Mengkofen eG
                </option>
                <option value="VR-Bank Ludwigsburg">VR-Bank Ludwigsburg</option>
                <option value="VR-Bank Main-Rhön eG">
                  VR-Bank Main-Rhön eG
                </option>
                <option value="VR-Bank Memmingen eG">
                  VR-Bank Memmingen eG
                </option>
                <option value="VR-Bank Memmingen eG EP">
                  VR-Bank Memmingen eG EP
                </option>
                <option value="VR-Bank Memmingen eG Eigen">
                  VR-Bank Memmingen eG Eigen
                </option>
                <option value="VR-Bank Neu-Ulm eG">VR-Bank Neu-Ulm eG</option>
                <option value="VR-Bank Niederschlesien">
                  VR-Bank Niederschlesien
                </option>
                <option value="VR-Bank Regensburg-Schwandorf">
                  VR-Bank Regensburg-Schwandorf
                </option>
                <option value="VR-Bank Rottal-Inn">VR-Bank Rottal-Inn</option>
                <option value="VR-Bank Saale-Unstrut eG">
                  VR-Bank Saale-Unstrut eG
                </option>
                <option value="VR-Bank Spangenberg-Morschen">
                  VR-Bank Spangenberg-Morschen
                </option>
                <option value="VR-Bank Vilshofen-Pocking eG">
                  VR-Bank Vilshofen-Pocking eG
                </option>
                <option value="VR-Bank Werdenfels, Garmisch-Partenkirchen">
                  VR-Bank Werdenfels, Garmisch-Partenkirchen
                </option>
                <option value="VR-Bank in Südniedersachsen eG">
                  VR-Bank in Südniedersachsen eG
                </option>
                <option value="VR-MainBank eG">VR-MainBank eG</option>
                <option value="VR-Musterbank">VR-Musterbank</option>
                <option value="VR-Musterbank BTO">VR-Musterbank BTO</option>
                <option value="VR-Musterbank COM-Bank">
                  VR-Musterbank COM-Bank
                </option>
                <option value="VR-Musterbank Fiducia AT">
                  VR-Musterbank Fiducia AT
                </option>
                <option value="VR-Musterbank VRB">VR-Musterbank VRB</option>
                <option value="VRB Heilbronn Schwäbisch Hall eG">
                  VRB Heilbronn Schwäbisch Hall eG
                </option>
                <option value="VRB Mitte">VRB Mitte</option>
                <option value="VRB Südliche Weinstraße-Wasgau">
                  VRB Südliche Weinstraße-Wasgau
                </option>
                <option value="VRB in Holstein">VRB in Holstein</option>
                <option value="VRB zwischen den Meeren">
                  VRB zwischen den Meeren
                </option>
                <option value="VReG - Volksbank Raiffeisenbank eG">
                  VReG - Volksbank Raiffeisenbank eG
                </option>
                <option value="VSK Goch-Kevelaer-Weeze">
                  VSK Goch-Kevelaer-Weeze
                </option>
                <option value="VSPK Eschenbach i.d.Opf. Neustadt a.d. Waldnaab Vohenstrauß">
                  VSPK Eschenbach i.d.Opf. Neustadt a.d. Waldnaab Vohenstrauß
                </option>
                <option value="VSPK Gunzenhausen">VSPK Gunzenhausen</option>
                <option value="VVB Brakel">VVB Brakel</option>
                <option value="VVB Dorsten">VVB Dorsten</option>
                <option value="VVB Hude">VVB Hude</option>
                <option value="VVB eG Bramgau-Osnabrück-Wittlage">
                  VVB eG Bramgau-Osnabrück-Wittlage
                </option>
                <option value="VVBeG Tableau Internetseiten">
                  VVBeG Tableau Internetseiten
                </option>
                <option value="VVRB eG Reinheim">VVRB eG Reinheim</option>
                <option value="VerbundVolksbank OWL">
                  VerbundVolksbank OWL
                </option>
                <option value="Vereinigte Spk im Märkischen Kreis">
                  Vereinigte Spk im Märkischen Kreis
                </option>
                <option value="Vereinigte VR Bank eG Wyk auf Föhr">
                  Vereinigte VR Bank eG Wyk auf Föhr
                </option>
                <option value="Vereinigte VR Kur- u.Rheinpfalz">
                  Vereinigte VR Kur- u.Rheinpfalz
                </option>
                <option value="Vereinigte Volksbank Raiffeisenbank eG, Simmern">
                  Vereinigte Volksbank Raiffeisenbank eG, Simmern
                </option>
                <option value="Vereinigte Volksbanken eG">
                  Vereinigte Volksbanken eG
                </option>
                <option value="VoBa Albstadt">VoBa Albstadt</option>
                <option value="VoBa Altshausen">VoBa Altshausen</option>
                <option value="VoBa Alzey Worms">VoBa Alzey Worms</option>
                <option value="VoBa BRAWO">VoBa BRAWO</option>
                <option value="VoBa Bad Saulgau">VoBa Bad Saulgau</option>
                <option value="VoBa Beckum-Lippstadt">
                  VoBa Beckum-Lippstadt
                </option>
                <option value="VoBa Bocholt">VoBa Bocholt</option>
                <option value="VoBa Breisgau Nord">VoBa Breisgau Nord</option>
                <option value="VoBa Bremen-Nord">VoBa Bremen-Nord</option>
                <option value="VoBa Bruchsal Bretten">
                  VoBa Bruchsal Bretten
                </option>
                <option value="VoBa Börde-Bernburg">VoBa Börde-Bernburg</option>
                <option value="VoBa Chemnitz">VoBa Chemnitz</option>
                <option value="VoBa Darmstadt Südhessen">
                  VoBa Darmstadt Südhessen
                </option>
                <option value="VoBa Dortmund Nordwest">
                  VoBa Dortmund Nordwest
                </option>
                <option value="VoBa Dreiländereck">VoBa Dreiländereck</option>
                <option value="VoBa Dresden-Bautzen">
                  VoBa Dresden-Bautzen
                </option>
                <option value="VoBa Düsseldorf N">VoBa Düsseldorf N</option>
                <option value="VoBa Düsseldorf Neuss">
                  VoBa Düsseldorf Neuss
                </option>
                <option value="VoBa Düsseldorf Neuss W">
                  VoBa Düsseldorf Neuss W
                </option>
                <option value="VoBa Elsen-Wewer-Borchen">
                  VoBa Elsen-Wewer-Borchen
                </option>
                <option value="VoBa Erft">VoBa Erft</option>
                <option value="VoBa Ermstal-Alb">VoBa Ermstal-Alb</option>
                <option value="VoBa Ettlingen">VoBa Ettlingen</option>
                <option value="VoBa Filder">VoBa Filder</option>
                <option value="VoBa Freiburg">VoBa Freiburg</option>
                <option value="VoBa Fürstenfeldbruck">
                  VoBa Fürstenfeldbruck
                </option>
                <option value="VoBa Gronau-Ahaus">VoBa Gronau-Ahaus</option>
                <option value="VoBa Göppingen">VoBa Göppingen</option>
                <option value="VoBa Halle Saale">VoBa Halle Saale</option>
                <option value="VoBa Hameln-Stadthagen">
                  VoBa Hameln-Stadthagen
                </option>
                <option value="VoBa Haselünne">VoBa Haselünne</option>
                <option value="VoBa Heinsberg">VoBa Heinsberg</option>
                <option value="VoBa Hellweg">VoBa Hellweg</option>
                <option value="VoBa Hildesheim-Lehrte-Pattensen">
                  VoBa Hildesheim-Lehrte-Pattensen
                </option>
                <option value="VoBa Hildesheimer Börde">
                  VoBa Hildesheimer Börde
                </option>
                <option value="VoBa Hilter-Melle">VoBa Hilter-Melle</option>
                <option value="VoBa Hochrhein">VoBa Hochrhein</option>
                <option value="VoBa Hohenlohe">VoBa Hohenlohe</option>
                <option value="VoBa Kaiserslautern">VoBa Kaiserslautern</option>
                <option value="VoBa Konstanz">VoBa Konstanz</option>
                <option value="VoBa Kraichgau">VoBa Kraichgau</option>
                <option value="VoBa Krefeld">VoBa Krefeld</option>
                <option value="VoBa Kurpfalz">VoBa Kurpfalz</option>
                <option value="VoBa Köln Bonn">VoBa Köln Bonn</option>
                <option value="VoBa Lahr">VoBa Lahr</option>
                <option value="VoBa Laupheim-Illertal">
                  VoBa Laupheim-Illertal
                </option>
                <option value="VoBa Lüneburger Heide">
                  VoBa Lüneburger Heide
                </option>
                <option value="VoBa Main-Tauber eG">VoBa Main-Tauber eG</option>
                <option value="VoBa Mainspitze">VoBa Mainspitze</option>
                <option value="VoBa Merz">VoBa Merz</option>
                <option value="VoBa Mittelhessen">VoBa Mittelhessen</option>
                <option value="VoBa Mittlerer Neckar">
                  VoBa Mittlerer Neckar
                </option>
                <option value="VoBa Mittweida">VoBa Mittweida</option>
                <option value="VoBa Mosbach">VoBa Mosbach</option>
                <option value="VoBa Nordschwarzwald">
                  VoBa Nordschwarzwald
                </option>
                <option value="VoBa Oberberg">VoBa Oberberg</option>
                <option value="VoBa Oldenburg-Land Delmenhorst">
                  VoBa Oldenburg-Land Delmenhorst
                </option>
                <option value="VoBa Pirna">VoBa Pirna</option>
                <option value="VoBa Rhein-Lippe">VoBa Rhein-Lippe</option>
                <option value="VoBa Rhein-Ruhr">VoBa Rhein-Ruhr</option>
                <option value="VoBa Rhein-Wehra">VoBa Rhein-Wehra</option>
                <option value="VoBa Riesa">VoBa Riesa</option>
                <option value="VoBa Ruhr-Mitte">VoBa Ruhr-Mitte</option>
                <option value="VoBa Schlangen">VoBa Schlangen</option>
                <option value="VoBa Schnathorst">VoBa Schnathorst</option>
                <option value="VoBa Schwarzwald-Donau-Neckar">
                  VoBa Schwarzwald-Donau-Neckar
                </option>
                <option value="VoBa Seesen">VoBa Seesen</option>
                <option value="VoBa Selm-Bork">VoBa Selm-Bork</option>
                <option value="VoBa Spree-Neiße eG">VoBa Spree-Neiße eG</option>
                <option value="VoBa Stade-Cuxhaven">VoBa Stade-Cuxhaven</option>
                <option value="VoBa Stendal">VoBa Stendal</option>
                <option value="VoBa Stuttgart">VoBa Stuttgart</option>
                <option value="VoBa Südheide">VoBa Südheide</option>
                <option value="VoBa Testbank">VoBa Testbank</option>
                <option value="VoBa Uelzen-Salzwedel">
                  VoBa Uelzen-Salzwedel
                </option>
                <option value="VoBa Ulm-Biberach">VoBa Ulm-Biberach</option>
                <option value="VoBa Vechta">VoBa Vechta</option>
                <option value="VoBa Vogtland-Saale-Orla">
                  VoBa Vogtland-Saale-Orla
                </option>
                <option value="VoBa Warendorf">VoBa Warendorf</option>
                <option value="VoBa Weschnitztal regional">
                  VoBa Weschnitztal regional
                </option>
                <option value="VoBa Weschnitztal überregional">
                  VoBa Weschnitztal überregional
                </option>
                <option value="VoBa Wolfenbüttel">VoBa Wolfenbüttel</option>
                <option value="VoBa am Württemberg">VoBa am Württemberg</option>
                <option value="VoBa an der Niers">VoBa an der Niers</option>
                <option value="VoBa eG im Kreis Freudenstadt">
                  VoBa eG im Kreis Freudenstadt
                </option>
                <option value="VoBa im Bergischen Land">
                  VoBa im Bergischen Land
                </option>
                <option value="VoBa im Elbe-Weser-Dreieck">
                  VoBa im Elbe-Weser-Dreieck
                </option>
                <option value="VoBa im Hochsauerland eG">
                  VoBa im Hochsauerland eG
                </option>
                <option value="VoBa im Unterland">VoBa im Unterland</option>
                <option value="VoBa in Schaumburg und Nienburg eG">
                  VoBa in Schaumburg und Nienburg eG
                </option>
                <option value="VoBa in Südwestfalen">
                  VoBa in Südwestfalen
                </option>
                <option value="VoBa in der Region eG">
                  VoBa in der Region eG
                </option>
                <option value="VoBa Überlingen">VoBa Überlingen</option>
                <option value="Voba Backnang">Voba Backnang</option>
                <option value="Voba Delitzsch eG">Voba Delitzsch eG</option>
                <option value="Voba Essen-Cappeln">Voba Essen-Cappeln</option>
                <option value="Voba Franken">Voba Franken</option>
                <option value="Voba Friedrichshafen-Tettnang eG">
                  Voba Friedrichshafen-Tettnang eG
                </option>
                <option value="Voba Hohenzollern-Balingen">
                  Voba Hohenzollern-Balingen
                </option>
                <option value="Voba Löbau-Zittau eG">
                  Voba Löbau-Zittau eG
                </option>
                <option value="Voba Mönchengladbach">
                  Voba Mönchengladbach
                </option>
                <option value="Voba Niederrhein">Voba Niederrhein</option>
                <option value="Voba Nordharz">Voba Nordharz</option>
                <option value="Voba Rhein-Erft-Köln">
                  Voba Rhein-Erft-Köln
                </option>
                <option value="Voba Rhein-Lahn-Limburg">
                  Voba Rhein-Lahn-Limburg
                </option>
                <option value="Voba Sprockhövel">Voba Sprockhövel</option>
                <option value="Voba Thüringen Mitte">
                  Voba Thüringen Mitte
                </option>
                <option value="Voba Vorpommern">Voba Vorpommern</option>
                <option value="Voba Vorpommern ">Voba Vorpommern </option>
                <option value="Voba Westerkappeln-Saerbeck">
                  Voba Westerkappeln-Saerbeck
                </option>
                <option value="Voba Westrhauderfehn">
                  Voba Westrhauderfehn
                </option>
                <option value="Voba Zuffenhausen">Voba Zuffenhausen</option>
                <option value="Voba eG Wümme-Wieste">
                  Voba eG Wümme-Wieste
                </option>
                <option value="Voba im Münsterland Eigen">
                  Voba im Münsterland Eigen
                </option>
                <option value="Voba im Münsterland Kombi-TOP">
                  Voba im Münsterland Kombi-TOP
                </option>
                <option value="Voba im Münsterland M">
                  Voba im Münsterland M
                </option>
                <option value="Voba im Münsterland Plattform">
                  Voba im Münsterland Plattform
                </option>
                <option value="Voba im Münsterland Vermittler intern">
                  Voba im Münsterland Vermittler intern
                </option>
                <option value="Volksbank Allgäu-Oberschwaben ">
                  Volksbank Allgäu-Oberschwaben{" "}
                </option>
                <option value="Volksbank Baumberge eG">
                  Volksbank Baumberge eG
                </option>
                <option value="Volksbank Berg eG">Volksbank Berg eG</option>
                <option value="Volksbank Butzbach eG">
                  Volksbank Butzbach eG
                </option>
                <option value="Volksbank DZPB Test">Volksbank DZPB Test</option>
                <option value="Volksbank Dammer Berge">
                  Volksbank Dammer Berge
                </option>
                <option value="Volksbank Gera Jena Rudolstadt">
                  Volksbank Gera Jena Rudolstadt
                </option>
                <option value="Volksbank Gescher eG">
                  Volksbank Gescher eG
                </option>
                <option value="Volksbank Halle/Westfal. eG">
                  Volksbank Halle/Westfal. eG
                </option>
                <option value="Volksbank Mittlerer Schwarzwald">
                  Volksbank Mittlerer Schwarzwald
                </option>
                <option value="Volksbank Münsingen eG">
                  Volksbank Münsingen eG
                </option>
                <option value="Volksbank Neckartal eG">
                  Volksbank Neckartal eG
                </option>
                <option value="Volksbank Nottuln eG">
                  Volksbank Nottuln eG
                </option>
                <option value="Volksbank Remseck eG">
                  Volksbank Remseck eG
                </option>
                <option value="Volksbank Sauerland eG">
                  Volksbank Sauerland eG
                </option>
                <option value="Volksbank Solling eG">
                  Volksbank Solling eG
                </option>
                <option value="Volksbank eG Lohne-Dinklage-Steinfeld-Mühlen">
                  Volksbank eG Lohne-Dinklage-Steinfeld-Mühlen
                </option>
                <option value="Volksbank eG, Löningen">
                  Volksbank eG, Löningen
                </option>
                <option value="Volksbank eG, Syke">Volksbank eG, Syke</option>
                <option value="Volksbank in der Hohen Mark eG">
                  Volksbank in der Hohen Mark eG
                </option>
                <option value="Volksbank pur eG">Volksbank pur eG</option>
                <option value="Volkswohl Bund">
                  Public Welfare Federation
                </option>
                <option value="Wartburg-Sparkasse">Wartburg Sparkasse</option>
                <option value="Weser-Elbe Sparkasse">
                  Weser-Elbe Sparkasse
                </option>
                <option value="Westerwald Bank">Westerwald Bank</option>
                <option value="Wiesbadener VoBa">Wiesbaden VoBa</option>
                <option value="Zeit+Gewinn-Bank">Time+Profit Bank</option>
                <option value="apobank">apobank</option>
                <option value="levoBank eG">levoBank eG</option>
                <option value="meine Volksbank Raiffeisenbank eG, Rosenheim">
                  my Volksbank Raiffeisenbank eG, Rosenheim
                </option>
                <option value="neue leben">new lives</option>
                <option value="r/d/s-Bank">r/d/s bank</option>
                <option value="start:bausparkasse">
                  start: building society
                </option>
                <option value="uniVersa">uniVersa</option>
                <option value="Sonstiger Darlehensgeber">Other lender</option>
              </select>

              <Box mt={4}>
                <Stack direction="row" alignItems="center" gap={3} flexWrap="wrap">
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">Mortgage</label>
                    <Box position="relative">
                      <input
                        type="number"
                        className="w_100 c_input border_0"
                        name="mortgage"
                      />
                      <span className="input-props">€</span>
                    </Box>
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">Loan amount</label>
                    <Box position="relative">
                      <input
                        type="number"
                        className="w_100 c_input border_0"
                        name="loanAmount"
                      />
                      <span className="input-props">€</span>
                    </Box>
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">Rate</label>
                    <Box position="relative">
                      <input
                        type="number"
                        className="w_100 c_input border_0"
                        name="rate"
                      />
                      <span className="input-props">€</span>
                    </Box>
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">
                      Debit interest
                    </label>
                    <Box position="relative">
                      <input
                        type="number"
                        className="w_100 c_input border_0"
                        name="debitInterest"
                      />
                      <span className="input-props">€</span>
                    </Box>
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">
                      Interest rate fixed until
                    </label>

                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name="interestRateFixed"
                    />
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">End of term</label>

                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name="interestRateFixed"
                    />
                  </Box>
                  <Box flexBasis="15%">
                    <label className="f15w400 label_block">
                      Current remaining det
                    </label>

                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name="currentRemainingDet"
                    />
                  </Box>
                  <Box flexBasis="25%">
                    <label className="f15w400 label_block">
                      Remaining debt at the redemption date
                    </label>

                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name="remainingDebtRedemptionDate"
                    />
                  </Box>
                  <Box>
                    <label className="f15w400 label_block">
                      Loan account number/IBAN
                    </label>

                    <input
                      type="text"
                      className="w_100 c_input border_0"
                      name="loanAccountNumber"
                    />
                  </Box>
                  <Box>
                    <label className="f15w400 label_block">
                      Primary school type
                    </label>
                    <Stack direction="row" alignItems="center" gap={3}>
                      <Box>
                        <label className="f15w400">
                          <input type="radio" name="primarySchoolType" />{" "}
                          <span>Letter mortgage</span>
                        </label>
                      </Box>
                      <Box>
                        <label className="f15w400">
                          <input type="radio" name="primarySchoolType" />{" "}
                          <span>Registered mortgage</span>
                        </label>
                      </Box>
                    </Stack>
                  </Box>
                  <Box marginLeft="auto">
                    <IconButton
                      sx={{ padding: 0 }}
                    >
                      <Icon icon="carbon:trash-can" width={15} height={15} />
                    </IconButton>
                  </Box>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </>
  );
}

export default Loans;
