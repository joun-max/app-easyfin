import {
  Box,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Typography
} from '@mui/material';
import React from 'react';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { CsTextFieldSM, CsSelectSM, CsTextAreaSM } from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';

function applicant2({ formik }) {
  // eslint
  const { applicantData, setApplicantData } = useAuth();

  const handleApplicantJob = (e) => {
    const val = e.target.value;
    setApplicantData({
      ...applicantData,
      houseHold: {
        ...applicantData.houseHold,
        applicant2: {
          ...applicantData.houseHold.applicant2,
          typeOfEmployement: val
        }
      }
    });
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={2}>
        <Typography as="p" fontWeight={600}>
          <Translations text="APPLICANT" /> 2
        </Typography>
        <Icon icon="carbon:trash-can" width={16} />
      </Stack>

      <Box className="applicant_form" mt={-1}>
        <Grid container columnSpacing={4} rowSpacing={2}>
          <Grid item xs={12}>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="applicant2.salutation"
                onChange={formik.onChange}>
                <FormControlLabel value="Herr" control={<Radio />} label="Herr" />
                <FormControlLabel value="Frau" control={<Radio />} label="Frau" />
              </RadioGroup>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              First name
            </Typography>
            <CsTextFieldSM
              fullwidth
              name="applicant2.firstName"
              className="border_0 c_input"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Last name
            </Typography>
            <CsTextFieldSM
              fullwidth
              name="applicant2.lastName"
              className="border_0 c_input"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Telephone
            </Typography>
            <Stack direction="row" gap={1}>
              <Box flexBasis={'30%'}>
                <CsTextFieldSM
                  fullwidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant2.telephone.code"
                  onChange={formik.handleChange}
                />
              </Box>
              <Box alignSelf="center">-</Box>
              <Box flex="1">
                <CsTextFieldSM
                  fullwidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant2.telephone.number"
                  onChange={formik.handleChange}
                />
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Email
            </Typography>
            <CsTextFieldSM
              fullwidth
              name="applicant2.email"
              className="border_0 c_input"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Stack direction="row" gap={1}>
              <Box flexBasis={'50%'}>
                <Typography as="label" variant="body1" mb={1}>
                  Date of birth
                </Typography>

                <CsTextFieldSM
                  fullwidth
                  type="date"
                  className="border_0 c_input"
                  name="applicant2.dob"
                  onChange={formik.handleChange}
                />
              </Box>
              <Box flexBasis="50%">
                <Typography as="label" variant="body1" mb={1}>
                  Birth place
                </Typography>

                <CsTextFieldSM
                  fullwidth
                  type="text"
                  className="border_0 c_input"
                  name="applicant2.birthPlace"
                  onChange={formik.handleChange}
                />
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Further contact option
            </Typography>
            <CsTextAreaSM
              fullWidth
              multiline
              name="applicant2.contactOptions"
              className="border_0 c_input"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              Street
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.street"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Typography as="label" variant="body1" mb={1}>
              Nr
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.no"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Typography as="label" variant="body1" mb={1}>
              Zip code
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.zipCode"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              City
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.city"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              Residence since
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.residenceSince"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              marital status
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                className="border_0 c_input"
                name="applicant2.maritalStatus"
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="Married">Married</MenuItem>
                <MenuItem value="Available">Available</MenuItem>
                <MenuItem value="Living separately">Living separately</MenuItem>
                <MenuItem value="Occur">Occur</MenuItem>
                <MenuItem value="Registered life partnership">Registered life partnership</MenuItem>
                <MenuItem value="Widowed">Widowed</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}></Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Nationality
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                className="border_0 c_input"
                name="applicant2.natinality"
                onChange={formik.handleChange}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="10">Deutschland</MenuItem>
                <MenuItem value="13">France</MenuItem>
                <MenuItem value="22">Netherlands</MenuItem>
                <MenuItem value="197">Switzerland</MenuItem>
                <MenuItem value="229">Türkiye</MenuItem>
                <MenuItem value="93">Great Britain and northern Ireland</MenuItem>
                <MenuItem value="-3">EU countries</MenuItem>
                <MenuItem value="7">Belgium</MenuItem>
                <MenuItem value="8">Bulgaria</MenuItem>
                <MenuItem value="9">Denmark</MenuItem>
                <MenuItem value="10">Deutschland</MenuItem>
                <MenuItem value="11">Estonia</MenuItem>
                <MenuItem value="12">Finland</MenuItem>
                <MenuItem value="13">France</MenuItem>
                <MenuItem value="14">Greece</MenuItem>
                <MenuItem value="15">Ireland</MenuItem>
                <MenuItem value="16">Italy</MenuItem>
                <MenuItem value="17">Croatia</MenuItem>
                <MenuItem value="18">Latvia</MenuItem>
                <MenuItem value="19">Lithuania</MenuItem>
                <MenuItem value="20">Luxemburg</MenuItem>
                <MenuItem value="21">Malta</MenuItem>
                <MenuItem value="22">Netherlands</MenuItem>
                <MenuItem value="23">Austria</MenuItem>
                <MenuItem value="24">Poland</MenuItem>
                <MenuItem value="25">Portugal</MenuItem>
                <MenuItem value="26">Romania</MenuItem>
                <MenuItem value="27">Sweden</MenuItem>
                <MenuItem value="28">Slovakia</MenuItem>
                <MenuItem value="29">Slovenia</MenuItem>
                <MenuItem value="30">Spain</MenuItem>
                <MenuItem value="31">Czech Republic</MenuItem>
                <MenuItem value="32">Hungary</MenuItem>
                <MenuItem value="33">Cyprus</MenuItem>

                <MenuItem value="-3">Non-EU countries</MenuItem>
                <MenuItem value="34">Afghanistan</MenuItem>
                <MenuItem value="35">Egypt Arab Republic</MenuItem>
                <MenuItem value="36">Åland</MenuItem>
                <MenuItem value="37">Albania</MenuItem>
                <MenuItem value="38">Algeria</MenuItem>
                <MenuItem value="39">American Samoa</MenuItem>
                <MenuItem value="40">Principality of Andorra</MenuItem>
                <MenuItem value="41">Angola</MenuItem>
                <MenuItem value="42">Anguilla</MenuItem>
                <MenuItem value="43">Antarctica</MenuItem>
                <MenuItem value="44">Antigua and Barbuda</MenuItem>
                <MenuItem value="45">Equatorial Guinea Republic</MenuItem>
                <MenuItem value="46">Argentina</MenuItem>
                <MenuItem value="47">Armenia</MenuItem>
                <MenuItem value="48">Aruba</MenuItem>
                <MenuItem value="49">Aserbaidschan</MenuItem>
                <MenuItem value="50">Äthiopien</MenuItem>
                <MenuItem value="51">Australien</MenuItem>
                <MenuItem value="52">Bahamas</MenuItem>
                <MenuItem value="53">Bahrain</MenuItem>
                <MenuItem value="54">Bangladesch</MenuItem>
                <MenuItem value="55">Barbados</MenuItem>
                <MenuItem value="56">Belize</MenuItem>
                <MenuItem value="57">Benin</MenuItem>
                <MenuItem value="58">Bermuda-Inseln</MenuItem>
                <MenuItem value="59">Bhutan</MenuItem>
                <MenuItem value="60">Bolivien</MenuItem>
                <MenuItem value="61">Bosnien und Herzegowina</MenuItem>
                <MenuItem value="62">Botsuana</MenuItem>
                <MenuItem value="63">Bouvet-Insel</MenuItem>
                <MenuItem value="64">Brasilien</MenuItem>
                <MenuItem value="65">Britische Territorien im Indischen Ozean</MenuItem>
                <MenuItem value="66">Brunei Darussalam</MenuItem>
                <MenuItem value="67">Burkina Faso</MenuItem>
                <MenuItem value="68">Burundi</MenuItem>
                <MenuItem value="69">Chile</MenuItem>
                <MenuItem value="70">China</MenuItem>
                <MenuItem value="71">Cookinseln</MenuItem>
                <MenuItem value="72">Costa Rica</MenuItem>
                <MenuItem value="73">Côte d&aposIvoire </MenuItem>
                <MenuItem value="74">Dominica</MenuItem>
                <MenuItem value="75">Dominikanische Republik</MenuItem>
                <MenuItem value="76">Dschibuti</MenuItem>
                <MenuItem value="77">Ecuador</MenuItem>
                <MenuItem value="78">El Salvador</MenuItem>
                <MenuItem value="79">Eritrea</MenuItem>
                <MenuItem value="80">Falkland-Inseln (Malvinen)</MenuItem>
                <MenuItem value="81">Färöer-Inseln</MenuItem>
                <MenuItem value="82">Fidschi</MenuItem>
                <MenuItem value="83">Franz. Südpolarterritorien</MenuItem>
                <MenuItem value="84">Französisch-Guyana</MenuItem>
                <MenuItem value="85">Französisch-Polynesien</MenuItem>
                <MenuItem value="86">Gabun</MenuItem>
                <MenuItem value="87">Gambia</MenuItem>
                <MenuItem value="88">Georgien</MenuItem>
                <MenuItem value="89">Ghana</MenuItem>
                <MenuItem value="90">Gibraltar</MenuItem>
                <MenuItem value="91">Grenada</MenuItem>
                <MenuItem value="92">Grönland</MenuItem>
                <MenuItem value="93">Großbritannien und Nordirland</MenuItem>
                <MenuItem value="94">Guadeloupe</MenuItem>
                <MenuItem value="95">Guam</MenuItem>
                <MenuItem value="96">Guatemala</MenuItem>
                <MenuItem value="97">Guinea</MenuItem>
                <MenuItem value="98">Guinea-Bissau</MenuItem>
                <MenuItem value="99">Guyana</MenuItem>
                <MenuItem value="100">Haiti</MenuItem>
                <MenuItem value="101">Heard-, MacDonald-Inseln</MenuItem>
                <MenuItem value="102">Honduras</MenuItem>
                <MenuItem value="103">Hongkong</MenuItem>
                <MenuItem value="104">Indien</MenuItem>
                <MenuItem value="105">Indonesien</MenuItem>
                <MenuItem value="106">Irak</MenuItem>
                <MenuItem value="107">Iran, Islamische Republik</MenuItem>
                <MenuItem value="108">Island</MenuItem>
                <MenuItem value="109">Israel</MenuItem>
                <MenuItem value="110">Jamaika</MenuItem>
                <MenuItem value="111">Japan</MenuItem>
                <MenuItem value="112">Jemen</MenuItem>
                <MenuItem value="113">Jordanien</MenuItem>
                <MenuItem value="114">Jungfern-Inseln (UK)</MenuItem>
                <MenuItem value="115">Jungfern-Inseln (USA)</MenuItem>
                <MenuItem value="116">Kaiman-Inseln</MenuItem>
                <MenuItem value="117">Kambodscha</MenuItem>
                <MenuItem value="118">Kamerun</MenuItem>
                <MenuItem value="119">Kanada</MenuItem>
                <MenuItem value="120">Kap Verde</MenuItem>
                <MenuItem value="121">Kasachstan</MenuItem>
                <MenuItem value="122">Katar</MenuItem>
                <MenuItem value="123">Kenia</MenuItem>
                <MenuItem value="124">Kirgisistan</MenuItem>
                <MenuItem value="125">Kiribati</MenuItem>
                <MenuItem value="126">Kokos-Inseln</MenuItem>
                <MenuItem value="127">Kolumbien</MenuItem>
                <MenuItem value="128">Komoren</MenuItem>
                <MenuItem value="129">Kongo (Dem. Rep. Kongo)</MenuItem>
                <MenuItem value="130">Kongo (Rep. Kongo)</MenuItem>
                <MenuItem value="131">Korea, Republik</MenuItem>
                <MenuItem value="132">Kosovo</MenuItem>
                <MenuItem value="133">Kuba</MenuItem>
                <MenuItem value="134">Kuwait</MenuItem>
                <MenuItem value="135">Laos</MenuItem>
                <MenuItem value="136">Lesotho</MenuItem>
                <MenuItem value="137">Libanon</MenuItem>
                <MenuItem value="138">Liberia</MenuItem>
                <MenuItem value="139">Libysch</MenuItem>
                <MenuItem value="140">Liechtenstein</MenuItem>
                <MenuItem value="141">Macao</MenuItem>
                <MenuItem value="142">Madagaskar</MenuItem>
                <MenuItem value="143">Malawi</MenuItem>
                <MenuItem value="144">Malaysia</MenuItem>
                <MenuItem value="145">Malediven</MenuItem>
                <MenuItem value="146">Mali</MenuItem>
                <MenuItem value="147">Marokko</MenuItem>
                <MenuItem value="148">Marshallinseln</MenuItem>
                <MenuItem value="149">Martinique</MenuItem>
                <MenuItem value="150">Mauretanien</MenuItem>
                <MenuItem value="151">Mauritius</MenuItem>
                <MenuItem value="152">Mayotte</MenuItem>
                <MenuItem value="153">Mazedonien</MenuItem>
                <MenuItem value="154">Mexiko</MenuItem>
                <MenuItem value="155">Mikronesien</MenuItem>
                <MenuItem value="156">Moldau, Republik</MenuItem>
                <MenuItem value="157">Monaco</MenuItem>
                <MenuItem value="158">Mongolei</MenuItem>
                <MenuItem value="159">Montenegro</MenuItem>
                <MenuItem value="160">Montserrat</MenuItem>
                <MenuItem value="161">Mosambik</MenuItem>
                <MenuItem value="162">Myanmar</MenuItem>
                <MenuItem value="163">Namibia</MenuItem>
                <MenuItem value="164">Nauru</MenuItem>
                <MenuItem value="165">Nepal</MenuItem>
                <MenuItem value="166">Neukaledonien</MenuItem>
                <MenuItem value="167">Neuseeland</MenuItem>
                <MenuItem value="168">Nicaragua</MenuItem>
                <MenuItem value="169">Niederländische Antillen</MenuItem>
                <MenuItem value="170">Niger</MenuItem>
                <MenuItem value="171">Nigeria</MenuItem>
                <MenuItem value="172">Niue</MenuItem>
                <MenuItem value="173">Nordkorea</MenuItem>
                <MenuItem value="174">Nordliche Mariannen Insel</MenuItem>
                <MenuItem value="175">Norfolk-Insel</MenuItem>
                <MenuItem value="176">Norwegen</MenuItem>
                <MenuItem value="177">Oman</MenuItem>
                <MenuItem value="178">Pakistan</MenuItem>
                <MenuItem value="179">Palästina (besetzte Territorien)</MenuItem>
                <MenuItem value="180">Palau</MenuItem>
                <MenuItem value="181">Panama</MenuItem>
                <MenuItem value="182">Papua-Neuguinea</MenuItem>
                <MenuItem value="183">Paraguay</MenuItem>
                <MenuItem value="184">Peru</MenuItem>
                <MenuItem value="185">Philippinen</MenuItem>
                <MenuItem value="186">Pitcairn-Inseln</MenuItem>
                <MenuItem value="187">Puerto Rico</MenuItem>
                <MenuItem value="188">Réunion</MenuItem>
                <MenuItem value="189">Ruanda</MenuItem>
                <MenuItem value="190">Russische Föderation</MenuItem>
                <MenuItem value="191">Salomonen</MenuItem>
                <MenuItem value="192">Sambia</MenuItem>
                <MenuItem value="193">Samoa</MenuItem>
                <MenuItem value="194">San Marino</MenuItem>
                <MenuItem value="195">São Tomé und Príncipe</MenuItem>
                <MenuItem value="196">Saudi-Arabien</MenuItem>
                <MenuItem value="197">Schweiz</MenuItem>
                <MenuItem value="198">Senegal</MenuItem>
                <MenuItem value="199">Serbien</MenuItem>
                <MenuItem value="200">Seychellen</MenuItem>
                <MenuItem value="201">Sierra Leone</MenuItem>
                <MenuItem value="202">Simbabwe</MenuItem>
                <MenuItem value="203">Singapur</MenuItem>
                <MenuItem value="204">Somalia</MenuItem>
                <MenuItem value="205">Sri Lanka</MenuItem>
                <MenuItem value="206">St. Helena</MenuItem>
                <MenuItem value="207">St. Kitts und Nevis</MenuItem>
                <MenuItem value="208">St. Lucia</MenuItem>
                <MenuItem value="209">St. Pierre und Miquelon</MenuItem>
                <MenuItem value="210">St. Vincent</MenuItem>
                <MenuItem value="211">South Georgia and Sandw. Islands</MenuItem>
                <MenuItem value="212">South Africa</MenuItem>
                <MenuItem value="213">Sudan</MenuItem>
                <MenuItem value="214">Suriname</MenuItem>
                <MenuItem value="215">Svalbard and Jan Mayen</MenuItem>
                <MenuItem value="216">Swasiland</MenuItem>
                <MenuItem value="217">Syria, Arab Republic</MenuItem>
                <MenuItem value="218">Tajikistan</MenuItem>
                <MenuItem value="219">Taiwan</MenuItem>
                <MenuItem value="220">Tanzania</MenuItem>
                <MenuItem value="221">Thailand</MenuItem>
                <MenuItem value="222">Timor read</MenuItem>
                <MenuItem value="223">Togo</MenuItem>
                <MenuItem value="224">Tokelau</MenuItem>
                <MenuItem value="225">Tonga</MenuItem>
                <MenuItem value="226">Trinidad and Tobago</MenuItem>
                <MenuItem value="227">Chad</MenuItem>
                <MenuItem value="228">Tunisia</MenuItem>
                <MenuItem value="229">Türkiye</MenuItem>
                <MenuItem value="230">Turkmenistan</MenuItem>
                <MenuItem value="231">Turks, Caicos Islands</MenuItem>
                <MenuItem value="232">Tuvalu</MenuItem>
                <MenuItem value="233">Remaining islands in the Pacific of the USA</MenuItem>
                <MenuItem value="234">Uganda</MenuItem>
                <MenuItem value="235">Ukraine</MenuItem>
                <MenuItem value="236">Uruguay</MenuItem>
                <MenuItem value="237">Uzbekistan</MenuItem>
                <MenuItem value="238">Vanuatu</MenuItem>
                <MenuItem value="239">Vatican City</MenuItem>
                <MenuItem value="240">Venezuela</MenuItem>
                <MenuItem value="241">United Arab Emirates</MenuItem>
                <MenuItem value="242">United States</MenuItem>
                <MenuItem value="243">Vietnam</MenuItem>
                <MenuItem value="244">Wallis and Futuna</MenuItem>
                <MenuItem value="245">Christmas Island (AUS)</MenuItem>
                <MenuItem value="246">Belarus</MenuItem>
                <MenuItem value="247">Western Sahara</MenuItem>
                <MenuItem value="248">Central African Republic</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Tax Id
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.taxId"
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Type of employment
            </Typography>
            <FormControl fullWidth>
              <CsSelectSM
                className="border_0 c_input"
                name="applicant2.typeOfEmployement"
                onChange={(e) => {
                  formik.handleChange(e);
                  handleApplicantJob(e);
                }}>
                <MenuItem value="">--select--</MenuItem>
                <MenuItem value="employee">employee</MenuItem>
                <MenuItem value="workers">workers</MenuItem>
                <MenuItem value="unemployed">unemployed</MenuItem>
                <MenuItem value="official">official</MenuItem>
                <MenuItem value="freelancer">freelancer</MenuItem>
                <MenuItem value="householdPerson">Housewife/househusband</MenuItem>
                <MenuItem value="Pensioner">Pensioner</MenuItem>
                <MenuItem value="selfEmployedPerson">Self-employed person</MenuItem>
              </CsSelectSM>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Net income
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.netIncome"
              onChange={formik.handleChange}
            />
          </Grid>
          {[
            'employee',
            'workers',
            'unemployed',
            'official',
            'freelancer',
            'householdPerson',
            'selfEmployedPerson'
          ].includes(formik.values.applicant2.typeOfEmployement) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Profession
              </Typography>
              <CsTextFieldSM
                fullwidth
                type="number"
                className="border_0 c_input"
                name="applicant2.profession"
              />
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Number of salaries per year
              </Typography>
              <FormControl fullWidth>
                <CsSelectSM
                  className="border_0 c_input"
                  name="applicant2.salariesPerYear"
                  onChange={formik.handleChange}>
                  <MenuItem value="12">12</MenuItem>
                  <MenuItem value="12.5">12,5</MenuItem>
                  <MenuItem value="13">13</MenuItem>
                  <MenuItem value="14.5">13,5</MenuItem>
                  <MenuItem value="14">14</MenuItem>
                  <MenuItem value="14.5">14,5</MenuItem>
                  <MenuItem value="15">15</MenuItem>
                </CsSelectSM>
              </FormControl>
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employer
              </Typography>
              <CsTextFieldSM
                fullwidth
                type="number"
                className="border_0 c_input"
                name="applicant2.employer"
                onChange={formik.handleChange}
              />
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Is the employer based in Germany?
              </Typography>
              <span>
                <input
                  type="radio"
                  value="yes"
                  name="applicant2.isEmployerInGermany"
                  id="employerYes"
                  onChange={formik.handleChange}
                />
                <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="employerYes">
                  Yes
                </label>
              </span>
              <span style={{ marginLeft: '25px' }}>
                <input
                  type="radio"
                  value="No"
                  name="applicant2.isEmployerInGermany"
                  id="employerNo"
                  onChange={formik.handleChange}
                />
                <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="employerNo">
                  No
                </label>
              </span>
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employed since
              </Typography>
              <CsTextFieldSM
                fullwidth
                type="number"
                className="border_0 c_input"
                name="applicant2.employedSince"
                onChange={formik.handleChange}
              />
            </Grid>
          )}
          {['freelancer', 'selfEmployedPerson'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Active since
                </Typography>
                <CsTextFieldSM
                  fullwidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant2.activeSince"
                  onChange={formik.handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Job title
                </Typography>
                <CsTextFieldSM
                  fullwidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant2.jobTitle"
                  onChange={formik.handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  company
                </Typography>
                <CsTextFieldSM
                  fullwidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant2.company"
                  onChange={formik.handleChange}
                />
              </Grid>
            </>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant2.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                &nbsp;
              </Typography>
              <input
                type="checkbox"
                name="applicant2.isProbation"
                value={'yes'}
                id="probationaryPeriod"
                onChange={formik.handleChange}
              />
              <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="probationaryPeriod">
                Probationary period
              </label>
            </Grid>
          )}
          {['employee', 'workers'].includes(formik.values.applicant2.typeOfEmployement) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employment status
              </Typography>
              <span>
                <input
                  type="radio"
                  value="unlimited"
                  id="employerunlimited"
                  name="applicant2.employmentStatus"
                  onChange={formik.handleChange}
                />
                <label
                  className="f15w400"
                  style={{ marginLeft: '5px' }}
                  htmlFor="employerunlimited">
                  unlimited
                </label>
              </span>
              <span style={{ marginLeft: '25px' }}>
                <input
                  type="radio"
                  value="limited"
                  id="employelimited"
                  name="applicant2.employmentStatus"
                  onChange={formik.handleChange}
                />
                <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="employelimited">
                  limited
                </label>
              </span>
            </Grid>
          )}
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            <Typography as="h4" mt={1} fontWeight={600}>
              Situation after retirement
            </Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Start of retirement
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.startOfRetirement"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Statutory pension
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.statutoryPension"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Private Rent
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.privateRent"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Other income
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.otherIncome"
              onChange={formik.handleChange}
            />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            <Typography as="h4" mt={1} fontWeight={600}>
              Riester information
            </Typography>
          </Grid>
          <Grid item xs={12} sm={5}>
            <Typography as="label" variant="body1" mb={1}>
              Social Security Number
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="text"
              className="border_0 c_input"
              name="applicant2.socialSecurityNumber"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              Income previous year
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.incomePreviousYear"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Income act. Year
            </Typography>
            <CsTextFieldSM
              fullwidth
              type="number"
              className="border_0 c_input"
              name="applicant2.incomeActYear"
              onChange={formik.handleChange}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default applicant2;
