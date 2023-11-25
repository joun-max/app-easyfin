import { Grid, Typography, Box, Divider } from "@mui/material";
import React from "react";

function Basisangaben({ formik }) {
  return (
    <>
      <Grid item xs={12} sm={4}>
        <label className="f15w400 label_block">Street</label>
        <input
          type="text"
          className="w_100 border_0 c_input"
          name="street"
          value={formik.values.street}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.street && formik.errors.street}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={2}>
        <label className="f15w400 label_block">house No</label>
        <input
          type="text"
          className="w_100 border_0 c_input"
          name="no"
          value={formik.values.no}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.no && formik.errors.no}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={2}>
        <label className="f15w400 label_block">zipcode</label>
        <input
          type="text"
          className="w_100 border_0 c_input"
          name="zipcode"
          value={formik.values.zipcode}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.zipcode && formik.errors.zipcode}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={4}>
        <label className="f15w400 label_block">City</label>
        <input
          type="text"
          className="w_100 border_0 c_input"
          name="city"
          value={formik.values.city}
          onChange={formik.handleChange}
        />
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.city && formik.errors.city}
        </Typography>
      </Grid>
      <Grid item xs={12} sm={6}>
        <label className="f15w400 label_block">Type of property</label>
        <select
          name="propertyType"
          onChange={formik.handleChange}
          className="w_100 border_0 c_input"
        >
          <option value="">--select--</option>
          <option value="Building ground">Building ground</option>
          <option value="Semi-detached house">Semi-detached house</option>
          <option value="condominium">condominium</option>
          <option value="detached house">detached house</option>
          <option value="PropertyWithoutType">Property Without Type</option>
          <option value="Apartment building">Apartment building</option>
          <option value="townhouse">Town house</option>
          <option value="Two-family house">Two-family house</option>
        </select>
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.art && formik.errors.art}
        </Typography>
      </Grid>
      {/* plot size */}
      <Grid item xs={12} sm={4}>
        <label className="f15w400 label_block">plot size</label>
        <Box position="relative">
          <input
            type="text"
            className="w_100 c_input border_0"
            name="plotSize"
            value={formik.values.plotSize}
            onChange={formik.handleChange}
          />
          <span className="input-props">
            m<sup>2</sup>
          </span>
        </Box>
        <Typography as="p" fontSize="13px" color="error.main">
          {formik.touched.plotSize && formik.errors.plotSize}
        </Typography>
      </Grid>

      {/* property type */}
      {["Building ground"].includes(formik.values.propertyType) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">Property Type</label>
          <label className="label_block">
            <input
              value="UNBUILT_RESIDENTIAL PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_RESIDENTIAL"
            />
            <label
              className="f15w400"
              style={{ textTransform: "capitalize", marginLeft: "8px" }}
              htmlFor="UNBUILT_RESIDENTIAL"
            >
              UNBUILT_RESIDENTIAL PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="UNBUILT_MIXED PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_MIXED"
            />
            <label
              className="f15w400"
              style={{ textTransform: "capitalize", marginLeft: "8px" }}
              htmlFor="UNBUILT_MIXED"
            >
              UNBUILT_MIXED PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="UNBUILT COMMERCIAL PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="UNBUILT_COMMERCIAL"
            />
            <label
              className="f15w400"
              style={{ textTransform: "capitalize", marginLeft: "8px" }}
              htmlFor="UNBUILT_COMMERCIAL"
            >
              UNBUILT COMMERCIAL PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="AGRICULTURAL_PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="AGRICULTURAL_PLOT"
            />
            <label
              className="f15w400"
              style={{ textTransform: "capitalize", marginLeft: "8px" }}
              htmlFor="AGRICULTURAL_PLOT"
            >
              AGRICULTURAL_PLOT
            </label>
          </label>
          <label className="label_block">
            <input
              value="OTHER_PLOT"
              type="radio"
              name="basement"
              onChange={formik.handleChange}
              id="OTHER_PLOT"
            />
            <label
              className="f15w400"
              style={{ textTransform: "capitalize", marginLeft: "8px" }}
              htmlFor="OTHER_PLOT"
            >
              OTHER_PLOT
            </label>
          </label>
        </Grid>
      )}

      {/* building object */}
      {[
        "Semi-detached house",
        "condominium",
        "detached house",
        "PropertyWithoutType",
        "Apartment building",
        "townhouse",
        "Two-family house",
      ].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">year of construction</label>
            <input
              type="text"
              className="w_100 border_0 c_input"
              name="yearOfConstruction"
              value={formik.values.yearOfConstruction}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Number of full floors</label>

            <input
              type="text"
              className="w_100 c_input border_0"
              name="noFullFloor"
              value={formik.values.noFullFloor}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">Custruction method</label>
            <span>
              <input
                type="radio"
                value="FREESTANDING"
                name="custructionMethod"
                id="employerYes"
                onChange={formik.handleChange}
              />
              <label
                className="f15w400"
                style={{ marginLeft: "5px" }}
                htmlFor="employerYes"
              >
                Solid
              </label>
            </span>
            <span style={{ marginLeft: "15px" }}>
              <input
                type="radio"
                value="other"
                name="custructionMethod"
                id="employerNo"
                onChange={formik.handleChange}
              />
              <label
                className="f15w400"
                style={{ marginLeft: "5px" }}
                htmlFor="employerNo"
              >
                Other
              </label>
            </span>
          </Grid>
          <Grid item xs={12} sm={3}>
            <label className="f15w400 label_block">&nbsp;</label>
            {formik.values.custructionMethod === "other" && (
              <select
                className="w_100 border_0 c_input"
                onChange={formik.handleChange}
              >
                <option value="SOLID">SOLID</option>
                <option value="WOOD">WOOD</option>
                <option value="GLASS_STEEL">GLASS_STEEL</option>
                <option value="FACHWERK_WITH_BRICKS">
                  FACHWERK_WITH_BRICKS
                </option>
                <option value="FACHWERK_WITH_STROH_LEHM">
                  FACHWERK_WITH_STROH_LEHM
                </option>
              </select>
            )}
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Condition</label>
            <select
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
            >
              <option value="">--select--</option>
              <option value="VERY GOOD">VERY GOOD</option>
              <option value="GOOD">GOOD</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="MODERATE">MODERATE</option>
              <option value="BAD">BAD</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Equipment</label>
            <select
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
            >
              <option value="">--select--</option>
              <option value="STRONG_UPPORTED">STRONG_UPPORTED</option>
              <option value="RAISED">RAISED</option>
              <option value="MEDIUM">MEDIUM</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Total area</label>

            <input
              type="text"
              className="w_100 c_input border_0"
              name="totalArea"
              value={formik.values.totalArea}
              onChange={formik.handleChange}
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Type of use</label>
            <select
              name="typeOfUse"
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
            >
              <option value="">--select--</option>
              <option value="owner-occupied">Owner occupied</option>
              <option value="rented">Rented</option>
              <option value="partially rented">Partially rented</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Commercial entry</label>
            <select
              name="commercialEntry"
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
            >
              <option value="">--select--</option>
              <option value="Existing Business">Existing Business</option>
              <option value="No Business">No Business</option>
            </select>
          </Grid>
          <Grid item xs={12} sm={4}>
            <label className="f15w400 label_block">Modernization Capture</label>
            <select
              name="ModernizationCapture"
              className="w_100 border_0 c_input"
              onChange={formik.handleChange}
            >
              <option value="">--select--</option>
              <option value="Existing Modernization">
                Existing Modernization
              </option>
              <option value="No Modernization">No Modernization</option>
            </select>
          </Grid>
        </>
      )}
      {/* building object ends*/}

      {/* house type */}
      {["Apartment building", "townhouse", "Two-family house"].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={4}>
          <label className="f15w400 label_block">house type</label>
          <select
            className="w_100 border_0 c_input"
            onChange={formik.handleChange}
            name="houseType"
          >
            <option value="FREESTANDING">FREESTANDING</option>
            <option value="HEADHOUSE">HEADHOUSE</option>
            <option value="GLASS_STEEL">GLASS_STEEL</option>
            <option value="MIDDLE HOUSE">MIDDLE HOUSE</option>
          </select>
        </Grid>
      )}

      {/* Granny flat */}
      {["Semi-detached house", "detached house", "townhouse"].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">Granny flat available</label>
          <span>
            <input
              type="radio"
              value="yes"
              name="grannyFlatAvailable"
              id="employerYes"
              onChange={formik.handleChange}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="employerYes"
            >
              Yes
            </label>
          </span>
          <span style={{ marginLeft: "25px" }}>
            <input
              type="radio"
              value="No"
              name="grannyFlatAvailable"
              id="employerNo"
              onChange={formik.handleChange}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="employerNo"
            >
              No
            </label>
          </span>
          <Typography as="p" fontSize="13px" color="error.main">
            {formik.touched.livingSpace && formik.errors.livingSpace}
          </Typography>
        </Grid>
      )}

      {/* fabricated */}
      {["Semi-detached house", "detached house", "Two-family house"].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">prefabricated house</label>
          <span>
            <input
              type="radio"
              value="yes"
              name="custructionMethod"
              id="prefabricatedYes"
              onChange={formik.handleChange}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="prefabricatedYes"
            >
              Yes
            </label>
          </span>
          <span style={{ marginLeft: "25px" }}>
            <input
              type="radio"
              value="no"
              name="custructionMethod"
              id="prefabricatedNo"
              onChange={formik.handleChange}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="prefabricatedNo"
            >
              NO
            </label>
          </span>
        </Grid>
      )}

      {/* Useable areas */}
      {[
        "Semi-detached house",
        "detached house",
        "Apartment building",
        "townhouse",
        "Two-family house",
      ].includes(formik.values.propertyType) && (
        <>
        <Grid item xs={12}>&nbsp;</Grid>
          <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">Attic</label>
            <label className="label_block">
              <input
                value="FULLY EQUIPPED"
                type="radio"
                name="attic"
                onChange={formik.handleChange}
                id="FULLY"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="FULLY"
              >
                FULLY EQUIPPED
              </label>
            </label>
            <label className="label_block">
              <input
                value="PARTIALLY DISCONNECTED"
                type="radio"
                name="attic"
                onChange={formik.handleChange}
                id="PARTIALLY"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="PARTIALLY"
              >
                PARTIALLY DISCONNECTED
              </label>
            </label>
            <label className="label_block">
              <input
                value="NOT_DEVELOPED"
                type="radio"
                name="attic"
                onChange={formik.handleChange}
                id="NOT_DEVELOPED"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="NOT_DEVELOPED"
              >
                NOT_DEVELOPED
              </label>
            </label>
            <label className="label_block">
              <input
                value="FLAT ROOF"
                type="radio"
                name="attic"
                onChange={formik.handleChange}
                id="FLAT"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="FLAT"
              >
                FLAT ROOF
              </label>
            </label>
          </Grid>
          <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">Basement</label>
            <label className="label_block">
              <input
                value="BASEMENT"
                type="radio"
                name="basement"
                onChange={formik.handleChange}
                id="BASEMENT"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="BASEMENT"
              >
                BASEMENT
              </label>
            </label>
            <label className="label_block">
              <input
                value="PARTIAL_LOWER CELLAR"
                type="radio"
                name="basement"
                onChange={formik.handleChange}
                id="PARTIAL_LOWER"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="PARTIAL_LOWER"
              >
                PARTIAL_LOWER CELLAR
              </label>
            </label>
            <label className="label_block">
              <input
                value="NOT_LOWER CELLAR"
                type="radio"
                name="basement"
                onChange={formik.handleChange}
                id="NOT_LOWER"
              />
              <label
                className="f15w400"
                style={{ textTransform: "capitalize", marginLeft: "8px" }}
                htmlFor="NOT_LOWER"
              >
                NOT_LOWER CELLAR
              </label>
            </label>
          </Grid>
        </>
      )}

      {/* co-owner share */}
      {["condominium"].includes(formik.values.propertyType) && (
        <>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: "#fff", borderWidth: "2px" }} />
          </Grid>
          <Grid item xs={12}>
            <Typography as="p" variant="subtitle2">
              Co-ownership share
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">Proportion</label>

            <input
              type="number"
              className="w_100 c_input border_0"
              name="proportion"
              value={formik.values.plotSize}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">Totally</label>

            <input
              type="number"
              className="w_100 c_input border_0"
              name="proportion"
              value={formik.values.plotSize}
              onChange={formik.handleChange}
            />
          </Grid>
          <Grid item xs={12}>
            <Divider sx={{ borderColor: "#fff", borderWidth: "2px" }} />
          </Grid>
        </>
      )}

      {["condominium", "Apartment building"].includes(
        formik.values.propertyType
      ) && (
        <>
        
          <Grid item xs={12} sm={6}>
            <label className="f15w400 label_block">
              Number of residential units in the property
            </label>

            <input
              type="number"
              className="w_100 c_input border_0"
              name="noResidentialUnits"
              value={formik.values.noResidentialUnits}
              onChange={formik.handleChange}
            />
          </Grid>
        </>
      )}
      {["condominium", "Apartment building"].includes(
        formik.values.propertyType
      ) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">
            Number of commercial units in the object
          </label>

          <input
            type="number"
            className="w_100 c_input border_0"
            name="noCommercialUnits"
            value={formik.values.noCommercialUnits}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
      {["condominium"].includes(formik.values.propertyType) && (
        <Grid item xs={12} sm={6}>
          <label className="f15w400 label_block">
            designation housing unit
          </label>

          <input
            type="text"
            className="w_100 c_input border_0"
            name="designationHousingUnit"
            value={formik.values.designationHousingUnit}
            onChange={formik.handleChange}
          />
        </Grid>
      )}
    </>
  );
}

export default Basisangaben;
