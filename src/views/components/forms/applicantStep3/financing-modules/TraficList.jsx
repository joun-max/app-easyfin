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
      { id: 304, label: 'BW 50', checked: false },
      { id: 305, label: 'BW 60', checked: false },
      { id: 306, label: 'BW 70', checked: false },
      { id: 307, label: 'BW 80', checked: false },
      { id: 308, label: 'BW 90', checked: false },
      { id: 309, label: 'BW 100', checked: false }
    ]
  },
  {
    category: 'LBS Süd',
    options: [
      { id: 304, label: 'BW 50', checked: false },
      { id: 305, label: 'BW 60', checked: false },
      { id: 306, label: 'BW 70', checked: false },
      { id: 307, label: 'BW 80', checked: false },
      { id: 308, label: 'BW 90', checked: false },
      { id: 309, label: 'BW 100', checked: false }
    ]
  },
  {
    category: 'LBS West',
    options: [
      { id: 310, label: 'LBS Classic 10', checked: false },
      { id: 311, label: 'LBS Classic 15', checked: false },
      { id: 312, label: 'LBS Classic 20', checked: false },
      { id: 313, label: 'LBS Premium 10', checked: false },
      { id: 314, label: 'LBS Premium 15', checked: false },
      { id: 315, label: 'LBS Premium 20', checked: false },
      { id: 316, label: 'LBS Premium 25', checked: false }
    ]
  }
];

const TraficList = ({ formik, value }) => {
  const [categories, setCategories] = useState(data);
  const [checkedData, setCheckedData] = useState([]); // Stores selected checkboxes
  const handleChange = (categoryIndex, selectedOptionIndex) => {
    const updatedCategories = [...categories];

    // Ensure only one checkbox is selected at a time in each category
    updatedCategories[categoryIndex].options = updatedCategories[categoryIndex].options.map(
      (option, optionIndex) => ({
        ...option,
        checked: optionIndex === selectedOptionIndex // Only the selected checkbox is true
      })
    );

    setCategories(updatedCategories);
    const updatedCheckedData = updatedCategories
      .map((cat) => cat.options.find((opt) => opt.checked)) // Get selected in each category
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
      {console.log()}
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
