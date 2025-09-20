import React from "react";
import Form from "react-bootstrap/Form";
import InputGroup from "react-bootstrap/InputGroup";
import { useForm, Controller } from "react-hook-form";
import * as Yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import translations from "@/translations";
import axios from "axios";

function FinanceForm() {
  const [success, setSuccess] = React.useState(false);
  const [commWay, setCommWay] = React.useState("Videochat");
  const [gender, setGender] = React.useState("Frau");
  const validationSchema = Yup.object({
    financed: Yup.string().required(translations.errors.required),
    equity_capital: Yup.string().required(translations.errors.required),
    net_income: Yup.string().required(translations.errors.required),
    loan_amount: Yup.string().required(translations.errors.required),
    firstName: Yup.string().required(translations.errors.required),
    lastName: Yup.string().required(translations.errors.required),
    house_number: Yup.string().required(translations.errors.required),
    postal_code: Yup.string().required(translations.errors.required),
    residence: Yup.string().required(translations.errors.required),
    email: Yup.string()
      .email(translations.errors.invalidEmail)
      .required(translations.errors.required),
    phone: Yup.number()
      .typeError(translations.errors.number)
      .required(translations.errors.required),
    agree: Yup.boolean().oneOf([true], translations.errors.required),
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
    defaultValues: {
      financed: "Ein-/Zweifamilienhaus",
      equity_capital: "",
      net_income: "",
      loan_amount: "",
      time: "ganztags",
      firstName: "",
      lastName: "",
      house_number: "",
      postal_code: "",
      residence: "",
      email: "",
      phone: "",
      agree: false,
    },
  });



  const handleGenderChange = (event, newAlignment) => {
    setGender(newAlignment);
  };

  const submit = (data) => {
    
    const sendLead = {
      leadType:"finanzierungszertifikat",
      source:"kh24",
      referrer:"/finanzierungszertifikat",
      leadData:{
        ...data,gender:gender
      }
    }
    
      axios
        .post(`${process.env.API_URL}/send-lead`, sendLead, {
          headers: { "Content-Type": "application/json" },
        })
        .then((res) => {
          
          setSuccess(true);
          reset();
        })
        .catch((err) => console.error(err));
   
  };

  return (
    <>
      <form onSubmit={handleSubmit(submit)}>
        <div className="row mt-4">
          <div className="col-sm-6 col-xs-12">
            <label className="mb-1">Zu finanzierendes Objekt*</label>
            <Controller
              name="financed"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Form.Select size="lg" {...field}>
                  <option value="Ein-/Zweifamilienhaus">
                    Ein-/Zweifamilienhaus
                  </option>
                  <option value="Doppelhaushälfte">Doppelhaushälfte</option>
                  <option value="Mehrfamilienhaus">Mehrfamilienhaus</option>
                  <option value="Reihenhaus">Reihenhaus</option>
                  <option value="Eigentumswohnung">Eigentumswohnung</option>
                </Form.Select>
              )}
            />
          </div>

          <div className="col-sm-6 col-xs-12">
            <label className="mb-1">Eigenkapital*</label>
            <Controller
              name="equity_capital"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <InputGroup className="mb-3" size="lg">
                  <Form.Control
                    aria-label="Eigenkapital"
                    aria-describedby="basic-addon2"
                    className="border-end-0"
                    {...field}
                  />
                  <InputGroup.Text id="basic-addon2" className="bg-white">
                    ,00 EUR
                  </InputGroup.Text>
                </InputGroup>
              )}
            />
          </div>

          <div className="col-md-6 mb-4">
            <label className="mb-1">Haushalts-Nettoeinkommen*</label>
            <Controller
              name="net_income"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <InputGroup size="lg" className={errors.net_income ? "invalid" : ""}>
                  <Form.Control
                    aria-label="Haushalts-Nettoeinkommen"
                    aria-describedby="basic-addon2"
                    className="border-end-0"
                    isInvalid={!!errors.net_income}
                    {...field}
                  />
                  <InputGroup.Text id="basic-addon2" className="bg-white">
                    ,00 EUR
                  </InputGroup.Text>
                </InputGroup>
              )}
            />
            {errors.net_income && (
              <p className="error">{errors.net_income.message}</p>
            )}
          </div>
          <div className="col-md-6 mb-4">
            <label className="mb-1">Darlehenssumme*</label>

            <Controller
              name="loan_amount"
              control={control}
              render={({ field }) => (
                <InputGroup size="lg" className={errors.loan_amount ? "invalid" : ""}>
                  <Form.Control
                    aria-label="Darlehenssumme"
                    aria-describedby="basic-addon2"
                    className="border-end-0"
                    isInvalid={!!errors.loan_amount}
                    {...field}
                  />
                  <InputGroup.Text id="basic-addon2" className="bg-white">
                    ,00 EUR
                  </InputGroup.Text>
                </InputGroup>
              )}
            />
            {errors.loan_amount && (
              <p className="error">{errors.loan_amount.message}</p>
            )}
          </div>

          <div className="col-xs-12 my-4">
            <div>
              <label className="mb-1">Anrede*</label>
            </div>

            <Form.Check
              inline
              label="Frau"
              name="gender"
              type="radio"
              id={`inline-frau`}
              checked={gender === "Frau"}
              value={gender}
              onChange={handleGenderChange}
            />
            <Form.Check
              inline
              label="Herr"
              name="gender"
              type="radio"
              id={`inline-herr`}
              checked={gender === "Herr"}
              value={gender}
              onChange={handleGenderChange}
            />
            <Form.Check
              inline
              label="Divers"
              name="gender"
              type="radio"
              id={`inline-divers`}
              checked={gender === "Divers"}
              value={gender}
              onChange={handleGenderChange}
            />
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">Vorname*</label>

            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <Form.Control type="text" size="lg" {...field}  isInvalid={!!errors.firstName}/>
              )}
            />
            {errors.firstName && (
              <p className="error">{errors.firstName.message}</p>
            )}
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">Nachname*</label>

            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <Form.Control type="text" size="lg" {...field} isInvalid={!!errors.lastName}/>
              )}
            />
            {errors.lastName && (
              <p className="error">{errors.lastName.message}</p>
            )}
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">Straße u. Hausnummer*</label>

            <Controller
              name="house_number"
              control={control}
              render={({ field }) => (
                <Form.Control type="text" size="lg" {...field} isInvalid={!!errors.house_number}/>
              )}
            />
            {errors.house_number && (
              <p className="error">{errors.house_number.message}</p>
            )}
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">Postleitzahl*</label>

            <Controller
              name="postal_code"
              control={control}
              render={({ field }) => (
                <Form.Control type="text" size="lg" {...field} isInvalid={!!errors.postal_code}/>
              )}
            />
            {errors.postal_code && (
              <p className="error">{errors.postal_code.message}</p>
            )}
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">Wohnort*</label>

            <Controller
              name="residence"
              control={control}
              render={({ field }) => (
                <Form.Control type="text" size="lg" {...field} isInvalid={!!errors.residence}/>
              )}
            />
            {errors.residence && (
              <p className="error">{errors.residence.message}</p>
            )}
          </div>
          <div className="col-sm-6 col-xs-12 mb-4">
            <label className="mb-1">E-mail*</label>

            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Form.Control type="email" size="lg" {...field} isInvalid={!!errors.email}/>
              )}
            />
            {errors.email && <p className="error">{errors.email.message}</p>}
          </div>
          <div className="col-sm-12 col-xs-12 mb-4">
            <label className="mb-1">Telefonnummer*</label>

            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <Form.Control type="number" size="lg" min="0" {...field} isInvalid={!!errors.phone}/>
              )}
            />
            {errors.phone && <p className="error">{errors.phone.message}</p>}
          </div>
          <div className="col-xs-12 mb-8 mt-2">
            <Controller
              name="agree"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <Form.Check
                  inline
                  label="Ich bestätige, dass ich die Erstinformation zur Kenntnis genommen und heruntergeladen habe."
                  name="agree"
                  type="checkbox"
                  id={`inline-agree`}
                  isInvalid={!!errors.agree}
                  {...field}
                />
              )}
            />
            {errors.agree && <p className="error">{errors.agree.message}</p>}
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary">
            Beratung vereinbaren
          </button>
        </div>
      </form>
    </>
  );
}

export default FinanceForm;
