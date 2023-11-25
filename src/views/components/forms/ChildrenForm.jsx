import React from "react";
import { Grid, IconButton, Stack, Box } from "@mui/material";
import { Icon } from "@iconify/react";
import { useAuth } from "@/hooks/useAuth";

function ChildrenForm({ item, setChildValue, i, removeChild }) {
  const { applicantData, setApplicantData } = useAuth();

  return (
    <>
      <Stack direction="row" alignItems="center" gap={2} mt={0.5} mb={"12px"}>
        <Box flexBasis={"20%"}>
          <label className="f15w400 label_block">Surname</label>
          <input
            type="text"
            className="border_0 c_input w-100"
            name="name"
            value={item.surname}
            onChange={(e) => {
              setChildValue(e, i, "surname");
            }}
          />
        </Box>
        <Box flexBasis={"13%"}>
          <label className="f15w400 label_block">Date of birth</label>
          <input
            type="text"
            className="border_0 c_input w-100"
            name="dob"
            value={item.dob}
            onChange={(e) => {
              setChildValue(e, i, "dob");
            }}
          />
        </Box>
        <Box flexBasis={"15%"}>
          <label className="f15w400 label_block">Child benifit</label>
          <span>
            <input
              type="radio"
              name="childBenifit"
              id="Childyes"
              value={"yes"}
              onChange={(e) => {
                setChildValue(e, i, "childBenifit");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="Childyes"
            >
              Yes
            </label>
          </span>
          <span style={{ marginLeft: "25px" }}>
            <input
              type="radio"
              name="childBenifit"
              id="employerNo"
              onChange={(e) => {
                setChildValue(e, i, "childBenifit");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="employerNo"
            >
              No
            </label>
          </span>
        </Box>
        <Box flexBasis={"15%"}>
          <label className="f15w400 label_block">Maintenaince Income</label>
          <span>
            <input
              type="radio"
              name="maintenainceIncome"
              id="maintenainceIncomeyes"
              value={item.maintenainceIncome}
              onChange={(e) => {
                setChildValue(e, i, "maintenainceIncome");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="maintenainceIncomeyes"
            >
              Yes
            </label>
          </span>
          <span style={{ marginLeft: "25px" }}>
            <input
              type="radio"
              name="maintenainceIncome"
              id="maintenainceIncomeNo"
              value={item.maintenainceIncome}
              onChange={(e) => {
                setChildValue(e, i, "maintenainceIncome");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="maintenainceIncomeNo"
            >
              No
            </label>
          </span>
        </Box>
        {item.maintenainceIncome && (
          <Box flexBasis={"10%"}>
            <label className="f15w400 label_block">Maintenaince amount</label>
            <input
              type="number"
              className="border_0 c_input"
              name="maintenainceamount"
              value={item.maintenainceamount}
              onChange={(e) => {
                setChildValue(e, i, "maintenainceamount");
              }}
            />
          </Box>
        )}
        <Box flex={1} flexBasis={"18%"}>
          <label className="f15w400 label_block">
            Child allowance for Riester?
          </label>

          <span>
            <input
              type="radio"
              name="childAllowanceRiester"
              id="Applicantno"
              value={item.childAllowanceRiester || "no"}
              onChange={(e) => {
                setChildValue(e, i, "childAllowanceRiester");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="Applicantno"
            >
              No
            </label>
          </span>
          <span style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="childAllowanceRiester"
              id="Applicant1"
              value={item.childAllowanceRiester || "applicant1"}
              onChange={(e) => {
                setChildValue(e, i, "childAllowanceRiester");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="Applicant1"
            >
              Applicant 1
            </label>
          </span>
          {applicantData.houseHold?.applicant2?.typeOfEmployement && (
            <span style={{ marginLeft: "20px" }}>
            <input
              type="radio"
              name="childAllowanceRiester"
              id="Applicant2"
              value={item.childAllowanceRiester || "applicant2"}
              onChange={(e) => {
                setChildValue(e, i, "childAllowanceRiester");
              }}
            />
            <label
              className="f15w400"
              style={{ marginLeft: "5px" }}
              htmlFor="Applicant2"
            >
              Applicant 2
            </label>
          </span>
          )}
          
        </Box>
        <Box flexBasis={"2%"}>
          <label className="f15w400 label_block">&nbsp;</label>
          <IconButton sx={{ padding: 0 }} onClick={() => removeChild(i)}>
            <Icon icon="carbon:trash-can" width={20} height={20} />
          </IconButton>
        </Box>
      </Stack>
    </>
  );
}

export default ChildrenForm;
