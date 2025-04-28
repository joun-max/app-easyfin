import React, { Fragment, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Typography,
  Box
} from '@mui/material';
import { SmCheckbox } from '@/@core/components/styledComponents';
import { BuildingSocietyRateListEnum } from '@/utils/LoanAppEnums ';
// import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const data = [
  {
    category: 'LBS Hessen-Thüringen',
    options: [
      { id: BuildingSocietyRateListEnum.LBS_HT_COMFORT_S, label: 'Comfort S', checked: false },
      { id: BuildingSocietyRateListEnum.LBS_HT_FLEX, label: 'Flex', checked: false },
      { id: BuildingSocietyRateListEnum.LBS_HT_HOME_L, label: 'Home L', checked: false },
      { id: BuildingSocietyRateListEnum.LBS_HT_HOME_M, label: 'Home M', checked: false },
      { id: BuildingSocietyRateListEnum.LBS_HT_HOME_XL, label: 'Home XL', checked: false }
    ]
  },
  {
    category: 'LBS NordOst',
    options: [
      {
        id: BuildingSocietyRateListEnum.LBS_OST_CLASSIC20_F3,
        label: 'Classic20 F3',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_CLASSIC20_F8,
        label: 'Classic20 F8',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_CLASSIC20_PLUS_F,
        label: 'Classic20 Plus F',
        checked: false
      },
      { id: BuildingSocietyRateListEnum.LBS_OST_KOMFORT_22, label: 'Komfort22', checked: false },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V250,
        label: 'Konstant 30 V250',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V310,
        label: 'Konstant 30 V310',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V330,
        label: 'Konstant 30 V330',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V350,
        label: 'Konstant 30 V350',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V370,
        label: 'Konstant 30 V370',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V390,
        label: 'Konstant 30 V390',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V410,
        label: 'Konstant 30 V410',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V430,
        label: 'Konstant 30 V430',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V450,
        label: 'Konstant 30 V450',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V470,
        label: 'Konstant 30 V470',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V490,
        label: 'Konstant 30 V490',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V510,
        label: 'Konstant 30 V510',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V530,
        label: 'Konstant 30 V530',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_KONSTANT30_V550,
        label: 'Konstant 30 V550',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_OST_SPRINT_22,
        label: 'Sprint22',
        checked: false
      }
    ]
  },
  {
    category: 'LBS NordWest',
    options: [
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_10_V1_2024,
        label: 'LBS-WT Fin 10 V1-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_10_V2_2024,
        label: 'LBS-WT Fin 10 V2-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_12_2024,
        label: 'LBS-WT Fin 12-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_15_V1_2024,
        label: 'LBS-WT Fin 15 V1-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_15_V2_2024,
        label: 'LBS-WT Fin 15 V2-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_FIN_SPEZIAL_2024,
        label: 'LBS-WT FinSpezial-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_MINI_2024,
        label: 'LBS-WT Mini-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_MOD_ECOFLEX_2024,
        label: 'LBS-WT Mod EcoFlex-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_MOD_ECOSPRINT_2024,
        label: 'LBS-WT Mod EcoSprint-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_MOD_FLEX_2024,
        label: 'LBS-WT Mod Flex-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_MOD_SPRINT_2024,
        label: 'LBS-WT Mod Sprint-2024',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_TRAUMSTART_YOUNG,
        label: 'TraumStart Young',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_NORDWEST_WT_PLUS,
        label: 'WohnTraum Plus',
        checked: false
      }
    ]
  },
  {
    category: 'LBS Saar',
    options: [
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_FINANZIERER_MAX,
        label: 'LBS_FinanziererMax',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_KLASSIK,
        label: 'LBS_Klassik',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_KLIMAFIT,
        label: 'LBS_Klimafit',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_TOP_RATE,
        label: 'LBS_KlimaLBS_TopRatefit',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_TOP_ZINS,
        label: 'LBS_TopZins',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_TOP_ZINS,
        label: 'LBS_TopZins',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SAAR_WOHNFIT,
        label: 'LBS_Wohnfit',
        checked: false
      }
    ]
  },
  {
    category: 'LBS Süd (Marktgebiet Bayern)',
    options: [
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_ANKOMMER_3_5,
        label: 'LBS-Ankommer 3,5 - (Basistarif/3,5‰) 0,10% | 2,49%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_ANKOMMER_5,
        label: 'LBS-Ankommer 5 - (Basistarif/5‰) 0,10% | 2,39%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_ANKOMMER_6,
        label: 'LBS-Ankommer 6 - (Basistarif/6‰) 0,10% | 2,29%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_BONUSBRINGER,
        label: 'LBS-Bonusbringer - (Sparen/VL-Anlage) 0,60% | +6,00% Bonus',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_SPRINTER_E,
        label: 'LBS-Sprinter - (Energetische Modern./7‰) 0,10% | 2,39%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_SPRINTER,
        label: 'LBS-Sprinter - (Schnelle Zuteilung/7‰) 0,10% | 2,69%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.LBS_SUED_ZINSSPARER,
        label: 'LBS-Zinssparer - (Bester Darlehenszins/8‰) 0,10% | 1,09%',
        checked: false
      }
    ]
  },
  {
    category: 'Alte Leipziger Bauspar',
    options: [
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_21XX_33,
        label: 'AL_Neo Klassik - ausgewogener Tarif (1,0) 0,90% | 3,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_22XX_33,
        label: 'AL_Neo Klassik - ausgewogener Tarif (1,6) 0,90% | 3,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_21XX_20,
        label: 'AL_Neo Klassik - flexibler Tarif (1,0) 0,90% | 3,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_22XX_20,
        label: 'AL_Neo Klassik - flexibler Tarif (1,6) 0,90% | 3,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_25XX_45,
        label: 'AL_Neo Niedrig - ausgewogener Tarif (1,0) 0,90% | 2,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_26XX_45,
        label: 'AL_Neo Niedrig - ausgewogener Tarif (1,6) 0,90% | 2,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_25XX_30,
        label: 'AL_Neo Niedrig - flexibler Tarif (1,0) 0,90% | 2,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_26XX_30,
        label: 'AL_Neo Niedrig - flexibler Tarif (1,6) 0,90% | 2,15%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.ALTE_LEIPZIGER_BS_22XX_33,
        label: 'Baufi Spezial 40 – Klassik ausgewogen (1,6) 0,90% | 3,15%',
        checked: false
      }
    ]
  },
  {
    category: 'BHW Bausparkasse',
    options: [
      {
        id: BuildingSocietyRateListEnum.BHW_TARIF_FI1N,
        label: 'BHW WohnBausparen (FI1N) 0,10% | 1,00%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BHW_TARIF_FI2N,
        label: 'BHW WohnBausparen (FI2N) 0,10% | 2,35%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BHW_TARIF_FX1N,
        label: 'BHW WohnBausparen Plus (FX1N) 0,10% | 1,25%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BHW_TARIF_FX2N,
        label: 'BHW WohnBausparen Plus (FX2N) 0,10% | 2,35%',
        checked: false
      }
    ]
  },
  {
    category: 'BKM',
    options: [
      {
        id: BuildingSocietyRateListEnum.BKM_HAUS_PLUS_BESTER_ZINS,
        label: 'HausPlus (Bester Zins) 0,01% | 0,99%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_HAUS_PLUS_NIEDRIGE_SPARRATE,
        label: 'HausPlus (Niedrige Sparrate) 0,01% | 2,29%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_HAUS_PLUS_NIEDRIGE_TILGUNG,
        label: 'HausPlus (Niedrige Tilgung) 0,01% | 2,29%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_HAUS_PLUS_OPTIMAL,
        label: 'HausPlus (Optimal) 0,01% | 2,29%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_HAUS_PLUS_WAHLZUTEILUNG,
        label: 'HausPlus (Wahlzuteilung) 0,01% | 2,29%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_ZINS_PLUS_2_BONUS,
        label: 'ZinsPlus (2% Bonusvariante) 0,25% | 2,99%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.BKM_ZINS_PLUS_3_BONUS,
        label: 'ZinsPlus (3% Bonusvariante) 0,25% | 2,99%',
        checked: false
      }
    ]
  },
  {
    category: 'Bausparkasse Wüstenrot',
    options: [
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01089_04_0000,
        label: 'Flex - 10 J. ZB – niedrige Sparrate Premium 1,25/1,50%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01090_04_0000,
        label: 'Flex - 10 J. ZB – niedrige Sparrate Premium 2,00/2,25%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01090_04_5000,
        label: 'Flex - 15 J. ZB – Zuteilung ca. 15 J. Premium 2,00/2,25%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01085_10_0000,
        label: 'Komfort - 10 ‰ Tilgung 0,01 % | 0,45 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01086_03_5000,
        label: 'Komfort - 3,5 ‰ Tilgung 0,01 % | 1,95 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01088_04_0000,
        label: 'Premium - 4 ‰ ZGM 0,01 % | 2,00 % bzw. 2,25 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01088_07_5000,
        label: 'Premium - ausgewogen 0,01 % | 2,00 % bzw. 2,25 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01088_08_0000,
        label: 'Premium - niedrige Sparrate 0,01 % | 2,00 % bzw. 2,25 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01087_08_0000,
        label: 'Premium - niedriger Zins 0,01 % | 1,25 % bzw. 1,50 %',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01094_04_5000,
        label: 'Spezial - ab 250 TEUR BSS 0,01 % | 1,60%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.WUESTENROT_01093_05_0000,
        label: 'Trend - variabel - 0,20-4,00 % | ab 2,69 %',
        checked: false
      }
    ]
  },
  {
    category: 'Signal Iduna',
    options: [
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_30,
        label: 'FREIraum 30 1% AG 0,20% | 2,48%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_30_16,
        label: 'FREIraum 30 1,6% AG 0,20% | 2,48%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_40,
        label: 'FREIraum 40 1% AG 0,70% | 2,49%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_40_16,
        label: 'FREIraum 40 1,6% AG 0,70% | 2,49',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_50,
        label: 'FREIraum 50 1% AG 0,20% | 1,78%',
        checked: false
      },
      {
        id: BuildingSocietyRateListEnum.SIGNAL_IDUNA_FREIRAUM_F_50_16,
        label: 'FREIraum 50 1,6% AG 0,20% | 1,78%',
        checked: false
      }
    ]
  }
];

const TraficList = ({ formik, value }) => {
  const [categories, setCategories] = useState(data);
  const [checkedData, setCheckedData] = useState([]); // Stores selected checkboxes
  const handleChange = (categoryIndex, selectedOptionIndex) => {
    const updatedCategories = [...categories];

    updatedCategories[categoryIndex].options = updatedCategories[categoryIndex].options.map(
      (option, optionIndex) => {
        if (optionIndex === selectedOptionIndex) {
          // Toggle: if already checked, uncheck it; otherwise check it
          return { ...option, checked: !option.checked };
        }
        return { ...option, checked: false }; // Uncheck all others
      }
    );

    setCategories(updatedCategories);

    const updatedCheckedData = updatedCategories
      .map((cat) => cat.options.find((opt) => opt.checked))
      .filter(Boolean); // Remove null values

    setCheckedData(updatedCheckedData);
  };

  useEffect(() => {
    formik.setFieldValue(
      'annuityDetails.repaymentRequest.homeSavingsWish.rateList',
      checkedData.map((item) => item.id)
    );
  }, [checkedData]);

  // Update checked state in categories based on formik values
  useEffect(() => {
    if (value?.annuityDetails?.repaymentRequest?.homeSavingsWish?.rateList) {
      const selectedIds = value?.annuityDetails.repaymentRequest.homeSavingsWish.rateList;

      const updatedCategories = categories.map((category) => ({
        ...category,
        options: category.options.map((option) => ({
          ...option,
          checked: selectedIds.includes(option.id) // Set checked if it's in formik values
        }))
      }));

      setCategories(updatedCategories);
      setCheckedData(
        updatedCategories.map((cat) => cat.options.find((opt) => opt.checked)).filter(Boolean)
      ); // Ensure only selected options are stored
    }
  }, [value?.annuityDetails?.repaymentRequest?.homeSavingsWish?.rateList]);

  return (
    <div>
      {categories.map((category, categoryIndex) => (
        <Box key={category.category} mb={4}>
          <Typography>{category.category}</Typography>

          <FormGroup>
            {category.options.map((option, optionIndex) => (
              <FormControlLabel
                key={option.id}
                control={
                  <SmCheckbox
                    checked={option.checked}
                    onChange={() => handleChange(categoryIndex, optionIndex)}
                  />
                }
                label={option.label}
              />
            ))}
          </FormGroup>
        </Box>
      ))}
    </div>
  );
};

export default TraficList;
