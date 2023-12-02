import { CsTextFieldSM } from '@/@core/components/styledComponents';
import {
  Box,
  Divider,
  FormControlLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Typography,
  FormControl
} from '@mui/material';
import React from 'react';
import { TextareaAutosize as BaseTextareaAutosize } from '@mui/base/TextareaAutosize';

function ApplicantForm({ formik }) {
  return (
    <>
      <Typography as="p" fontWeight={600} mb={2}>
        Antragsteller 1
      </Typography>
      <Box className="applicant_form" mt={-0.5}>
        <Grid container columnSpacing={4} rowSpacing={2}>
          <Grid item xs={12}>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-row-radio-buttons-group-label"
                name="applicant1.salutation"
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
            <CsTextFieldSM fullWidth name="applicant1.firstName" onChange={formik.handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Last name
            </Typography>
            <CsTextFieldSM
              fullWidth
              name="applicant1.lastName"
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
                  fullWidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant1.telephone.code"
                  onChange={formik.handleChange}
                />
              </Box>
              <Box>-</Box>
              <Box flex="1">
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant1.telephone.number"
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
              fullWidth
              type="email"
              name="applicant1.email"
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
                  fullWidth
                  type="date"
                  className="border_0 c_input"
                  name="applicant1.dob"
                  onChange={formik.handleChange}
                />
              </Box>
              <Box flexBasis="50%">
                <Typography as="label" variant="body1" mb={1}>
                  Birth place
                </Typography>

                <CsTextFieldSM
                  fullWidth
                  type="text"
                  className="border_0 c_input"
                  name="applicant1.birthPlace"
                  onChange={formik.handleChange}
                />
              </Box>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Further contact option
            </Typography>
            <BaseTextareaAutosize
              name="applicant1.contactOptions"
              className="border_0 c_input"
              onChange={formik.handleChange}></BaseTextareaAutosize>
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12} sm={5}>
            <Typography as="label" variant="body1" mb={1}>
              Street
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.street"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={1}>
            <Typography as="label" variant="body1" mb={1}>
              Nr
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.no"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <Typography as="label" variant="body1" mb={1}>
              Zip code
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.zipCode"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              City
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.city"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography as="label" variant="body1" mb={1}>
              Residence since
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.residenceSince"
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
            <select
              className="border_0 c_input"
              name="applicant1.maritalStatus"
              onChange={formik.handleChange}>
              <option value="">--select--</option>
              <option value="Married">Married</option>
              <option value="Available">Available</option>
              <option value="Living separately">Living separately</option>
              <option value="Occur">Occur</option>
              <option value="Registered life partnership">Registered life partnership</option>
              <option value="Widowed">Widowed</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={6}></Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Nationality
            </Typography>
            <select
              className="border_0 c_input"
              name="applicant1.natinality"
              onChange={formik.handleChange}>
              <option value="">--select--</option>
              <option value="10">Deutschland</option>
              <option value="13">France</option>
              <option value="22">Netherlands</option>
              <option value="197">Switzerland</option>
              <option value="229">Türkiye</option>
              <option value="93">Great Britain and northern Ireland</option>
              <option value="-3">EU countries</option>
              <option value="7">Belgium</option>
              <option value="8">Bulgaria</option>
              <option value="9">Denmark</option>
              <option value="10">Deutschland</option>
              <option value="11">Estonia</option>
              <option value="12">Finland</option>
              <option value="13">France</option>
              <option value="14">Greece</option>
              <option value="15">Ireland</option>
              <option value="16">Italy</option>
              <option value="17">Croatia</option>
              <option value="18">Latvia</option>
              <option value="19">Lithuania</option>
              <option value="20">Luxemburg</option>
              <option value="21">Malta</option>
              <option value="22">Netherlands</option>
              <option value="23">Austria</option>
              <option value="24">Poland</option>
              <option value="25">Portugal</option>
              <option value="26">Romania</option>
              <option value="27">Sweden</option>
              <option value="28">Slovakia</option>
              <option value="29">Slovenia</option>
              <option value="30">Spain</option>
              <option value="31">Czech Republic</option>
              <option value="32">Hungary</option>
              <option value="33">Cyprus</option>

              <option value="-3">Non-EU countries</option>
              <option value="34">Afghanistan</option>
              <option value="35">Egypt Arab Republic</option>
              <option value="36">Åland</option>
              <option value="37">Albania</option>
              <option value="38">Algeria</option>
              <option value="39">American Samoa</option>
              <option value="40">Principality of Andorra</option>
              <option value="41">Angola</option>
              <option value="42">Anguilla</option>
              <option value="43">Antarctica</option>
              <option value="44">Antigua and Barbuda</option>
              <option value="45">Equatorial Guinea Republic</option>
              <option value="46">Argentina</option>
              <option value="47">Armenia</option>
              <option value="48">Aruba</option>
              <option value="49">Aserbaidschan</option>
              <option value="50">Äthiopien</option>
              <option value="51">Australien</option>
              <option value="52">Bahamas</option>
              <option value="53">Bahrain</option>
              <option value="54">Bangladesch</option>
              <option value="55">Barbados</option>
              <option value="56">Belize</option>
              <option value="57">Benin</option>
              <option value="58">Bermuda-Inseln</option>
              <option value="59">Bhutan</option>
              <option value="60">Bolivien</option>
              <option value="61">Bosnien und Herzegowina</option>
              <option value="62">Botsuana</option>
              <option value="63">Bouvet-Insel</option>
              <option value="64">Brasilien</option>
              <option value="65">Britische Territorien im Indischen Ozean</option>
              <option value="66">Brunei Darussalam</option>
              <option value="67">Burkina Faso</option>
              <option value="68">Burundi</option>
              <option value="69">Chile</option>
              <option value="70">China</option>
              <option value="71">Cookinseln</option>
              <option value="72">Costa Rica</option>
              <option value="73">Côte d&aposIvoire </option>
              <option value="74">Dominica</option>
              <option value="75">Dominikanische Republik</option>
              <option value="76">Dschibuti</option>
              <option value="77">Ecuador</option>
              <option value="78">El Salvador</option>
              <option value="79">Eritrea</option>
              <option value="80">Falkland-Inseln (Malvinen)</option>
              <option value="81">Färöer-Inseln</option>
              <option value="82">Fidschi</option>
              <option value="83">Franz. Südpolarterritorien</option>
              <option value="84">Französisch-Guyana</option>
              <option value="85">Französisch-Polynesien</option>
              <option value="86">Gabun</option>
              <option value="87">Gambia</option>
              <option value="88">Georgien</option>
              <option value="89">Ghana</option>
              <option value="90">Gibraltar</option>
              <option value="91">Grenada</option>
              <option value="92">Grönland</option>
              <option value="93">Großbritannien und Nordirland</option>
              <option value="94">Guadeloupe</option>
              <option value="95">Guam</option>
              <option value="96">Guatemala</option>
              <option value="97">Guinea</option>
              <option value="98">Guinea-Bissau</option>
              <option value="99">Guyana</option>
              <option value="100">Haiti</option>
              <option value="101">Heard-, MacDonald-Inseln</option>
              <option value="102">Honduras</option>
              <option value="103">Hongkong</option>
              <option value="104">Indien</option>
              <option value="105">Indonesien</option>
              <option value="106">Irak</option>
              <option value="107">Iran, Islamische Republik</option>
              <option value="108">Island</option>
              <option value="109">Israel</option>
              <option value="110">Jamaika</option>
              <option value="111">Japan</option>
              <option value="112">Jemen</option>
              <option value="113">Jordanien</option>
              <option value="114">Jungfern-Inseln (UK)</option>
              <option value="115">Jungfern-Inseln (USA)</option>
              <option value="116">Kaiman-Inseln</option>
              <option value="117">Kambodscha</option>
              <option value="118">Kamerun</option>
              <option value="119">Kanada</option>
              <option value="120">Kap Verde</option>
              <option value="121">Kasachstan</option>
              <option value="122">Katar</option>
              <option value="123">Kenia</option>
              <option value="124">Kirgisistan</option>
              <option value="125">Kiribati</option>
              <option value="126">Kokos-Inseln</option>
              <option value="127">Kolumbien</option>
              <option value="128">Komoren</option>
              <option value="129">Kongo (Dem. Rep. Kongo)</option>
              <option value="130">Kongo (Rep. Kongo)</option>
              <option value="131">Korea, Republik</option>
              <option value="132">Kosovo</option>
              <option value="133">Kuba</option>
              <option value="134">Kuwait</option>
              <option value="135">Laos</option>
              <option value="136">Lesotho</option>
              <option value="137">Libanon</option>
              <option value="138">Liberia</option>
              <option value="139">Libysch</option>
              <option value="140">Liechtenstein</option>
              <option value="141">Macao</option>
              <option value="142">Madagaskar</option>
              <option value="143">Malawi</option>
              <option value="144">Malaysia</option>
              <option value="145">Malediven</option>
              <option value="146">Mali</option>
              <option value="147">Marokko</option>
              <option value="148">Marshallinseln</option>
              <option value="149">Martinique</option>
              <option value="150">Mauretanien</option>
              <option value="151">Mauritius</option>
              <option value="152">Mayotte</option>
              <option value="153">Mazedonien</option>
              <option value="154">Mexiko</option>
              <option value="155">Mikronesien</option>
              <option value="156">Moldau, Republik</option>
              <option value="157">Monaco</option>
              <option value="158">Mongolei</option>
              <option value="159">Montenegro</option>
              <option value="160">Montserrat</option>
              <option value="161">Mosambik</option>
              <option value="162">Myanmar</option>
              <option value="163">Namibia</option>
              <option value="164">Nauru</option>
              <option value="165">Nepal</option>
              <option value="166">Neukaledonien</option>
              <option value="167">Neuseeland</option>
              <option value="168">Nicaragua</option>
              <option value="169">Niederländische Antillen</option>
              <option value="170">Niger</option>
              <option value="171">Nigeria</option>
              <option value="172">Niue</option>
              <option value="173">Nordkorea</option>
              <option value="174">Nordliche Mariannen Insel</option>
              <option value="175">Norfolk-Insel</option>
              <option value="176">Norwegen</option>
              <option value="177">Oman</option>
              <option value="178">Pakistan</option>
              <option value="179">Palästina (besetzte Territorien)</option>
              <option value="180">Palau</option>
              <option value="181">Panama</option>
              <option value="182">Papua-Neuguinea</option>
              <option value="183">Paraguay</option>
              <option value="184">Peru</option>
              <option value="185">Philippinen</option>
              <option value="186">Pitcairn-Inseln</option>
              <option value="187">Puerto Rico</option>
              <option value="188">Réunion</option>
              <option value="189">Ruanda</option>
              <option value="190">Russische Föderation</option>
              <option value="191">Salomonen</option>
              <option value="192">Sambia</option>
              <option value="193">Samoa</option>
              <option value="194">San Marino</option>
              <option value="195">São Tomé und Príncipe</option>
              <option value="196">Saudi-Arabien</option>
              <option value="197">Schweiz</option>
              <option value="198">Senegal</option>
              <option value="199">Serbien</option>
              <option value="200">Seychellen</option>
              <option value="201">Sierra Leone</option>
              <option value="202">Simbabwe</option>
              <option value="203">Singapur</option>
              <option value="204">Somalia</option>
              <option value="205">Sri Lanka</option>
              <option value="206">St. Helena</option>
              <option value="207">St. Kitts und Nevis</option>
              <option value="208">St. Lucia</option>
              <option value="209">St. Pierre und Miquelon</option>
              <option value="210">St. Vincent</option>
              <option value="211">South Georgia and Sandw. Islands</option>
              <option value="212">South Africa</option>
              <option value="213">Sudan</option>
              <option value="214">Suriname</option>
              <option value="215">Svalbard and Jan Mayen</option>
              <option value="216">Swasiland</option>
              <option value="217">Syria, Arab Republic</option>
              <option value="218">Tajikistan</option>
              <option value="219">Taiwan</option>
              <option value="220">Tanzania</option>
              <option value="221">Thailand</option>
              <option value="222">Timor read</option>
              <option value="223">Togo</option>
              <option value="224">Tokelau</option>
              <option value="225">Tonga</option>
              <option value="226">Trinidad and Tobago</option>
              <option value="227">Chad</option>
              <option value="228">Tunisia</option>
              <option value="229">Türkiye</option>
              <option value="230">Turkmenistan</option>
              <option value="231">Turks, Caicos Islands</option>
              <option value="232">Tuvalu</option>
              <option value="233">Remaining islands in the Pacific of the USA</option>
              <option value="234">Uganda</option>
              <option value="235">Ukraine</option>
              <option value="236">Uruguay</option>
              <option value="237">Uzbekistan</option>
              <option value="238">Vanuatu</option>
              <option value="239">Vatican City</option>
              <option value="240">Venezuela</option>
              <option value="241">United Arab Emirates</option>
              <option value="242">United States</option>
              <option value="243">Vietnam</option>
              <option value="244">Wallis and Futuna</option>
              <option value="245">Christmas Island (AUS)</option>
              <option value="246">Belarus</option>
              <option value="247">Western Sahara</option>
              <option value="248">Central African Republic</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Tax Id
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.taxId"
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Type of employment
            </Typography>
            <select
              className="border_0 c_input"
              name="applicant1.typeOfEmployement"
              onChange={formik.handleChange}>
              <option value="">--select--</option>
              <option value="employee">employee</option>
              <option value="workers">workers</option>
              <option value="unemployed">unemployed</option>
              <option value="official">official</option>
              <option value="freelancer">freelancer</option>
              <option value="householdPerson">Housewife/househusband</option>
              <option value="Pensioner">Pensioner</option>
              <option value="selfEmployedPerson">Self-employed person</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Net income
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.netIncome"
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
          ].includes(formik.values.applicant1.typeOfEmployement) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Profession
              </Typography>
              <input type="number" className="border_0 c_input" name="applicant1.profession" />
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant1.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Number of salaries per year
              </Typography>
              <select
                className="border_0 c_input"
                name="applicant1.salariesPerYear"
                onChange={formik.handleChange}>
                <option value="12">12</option>
                <option value="12.5">12,5</option>
                <option value="13">13</option>
                <option value="14.5">13,5</option>
                <option value="14">14</option>
                <option value="14.5">14,5</option>
                <option value="15">15</option>
              </select>
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant1.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employer
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name="applicant1.employer"
                onChange={formik.handleChange}
              />
            </Grid>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant1.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Is the employer based in Germany?
              </Typography>
              <span>
                <input
                  type="radio"
                  value="yes"
                  name="applicant1.isEmployerInGermany"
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
                  name="applicant1.isEmployerInGermany"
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
            formik.values.applicant1.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employed since
              </Typography>
              <CsTextFieldSM
                fullWidth
                type="number"
                className="border_0 c_input"
                name="applicant1.employedSince"
                onChange={formik.handleChange}
              />
            </Grid>
          )}
          {['freelancer', 'selfEmployedPerson'].includes(
            formik.values.applicant1.typeOfEmployement
          ) && (
            <>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Active since
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant1.activeSince"
                  onChange={formik.handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  Job title
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant1.jobTitle"
                  onChange={formik.handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography as="label" variant="body1" mb={1}>
                  company
                </Typography>
                <CsTextFieldSM
                  fullWidth
                  type="number"
                  className="border_0 c_input"
                  name="applicant1.company"
                  onChange={formik.handleChange}
                />
              </Grid>
            </>
          )}
          {['employee', 'workers', 'official'].includes(
            formik.values.applicant1.typeOfEmployement
          ) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                &nbsp;
              </Typography>
              <input
                type="checkbox"
                name="applicant1.isProbation"
                value={'yes'}
                id="probationaryPeriod"
                onChange={formik.handleChange}
              />
              <label className="f15w400" style={{ marginLeft: '5px' }} htmlFor="probationaryPeriod">
                Probationary period
              </label>
            </Grid>
          )}
          {['employee', 'workers'].includes(formik.values.applicant1.typeOfEmployement) && (
            <Grid item xs={12} sm={6}>
              <Typography as="label" variant="body1" mb={1}>
                Employment status
              </Typography>
              <span>
                <input
                  type="radio"
                  value="unlimited"
                  id="employerunlimited"
                  name="applicant1.employmentStatus"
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
                  name="applicant1.employmentStatus"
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
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.startOfRetirement"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Statutory pension
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.statutoryPension"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Private Rent
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.privateRent"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Other income
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.otherIncome"
              onChange={formik.handleChange}
            />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ borderColor: '#fff', borderWidth: '2px' }} />
            <Typography as="h4" mt={1} fontWeight={600}>
              Riester information
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography as="label" variant="body1" mb={1}>
              Social Security Number
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="text"
              className="border_0 c_input"
              name="applicant1.socialSecurityNumber"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Income previous year
            </Typography>
            <input
              type="number"
              className="border_0 c_input"
              name="applicant1.incomePreviousYear"
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography as="label" variant="body1" mb={1}>
              Income act. Year
            </Typography>
            <CsTextFieldSM
              fullWidth
              type="number"
              className="border_0 c_input"
              name="applicant1.incomeActYear"
              onChange={formik.handleChange}
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
}

export default ApplicantForm;
