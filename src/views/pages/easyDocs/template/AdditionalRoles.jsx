'use client';

import { useEffect, useState } from 'react';

import styles from '@/styles/components/AdditionalRoles.module.css';
import { useFormik } from 'formik';
import * as yup from 'yup';
import Translations from '@/layouts/components/Translations';
import {
  Box,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material';
import {
  createCompanyUserApi,
  getCompanyUserListApi,
  getParticipantsApi,
  postParticipantsApi,
  removeCompanyUserApi,
  updateCompanyUserApi
} from '@/services/api/private';
import { toast } from 'react-toastify';
import { companyUserEnum } from '@/utils/LoanAppEnums';
import CompanyUserForm from '../molecules/CompanyUserForm';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import { useRouter } from 'next/router';
import { useDispatch } from 'react-redux';
import { setParticipantLoading } from '@/redux/slices/documentSlice';

const colors = [
  '#006B6E',
  '#1565C0',
  '#2E7D32',
  '#7B1FA2',
  '#E65100',
  '#C62828',
  '#5C6BC0',
  '#00838F',
  '#558B2F',
  '#6D4C41'
];

export default function AdditionalRoles({ close, from = 'easyDocs' }) {
  const [selectedColor, setSelectedColor] = useState('#006B6E');
  const [roles, setRoles] = useState(null);
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dloading, setDLoading] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [activeEditparticipants, setActiveEditparticipants] = useState(null);
  const [openSideBar, setOpenSideBar] = useState(false);
  const [participantSaving, setParticipantSaving] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const dispatch = useDispatch();

  const handleEdit = (doc) => {
    setActiveEditparticipants(doc);
    if (from == 'easyDocs') {
      setShowRoleForm(true);
    } else {
      setOpenSideBar(true);
    }
  };

  const handleHideForm = () => {
    setShowRoleForm(false);
    setActiveEditparticipants(null);
  };

  const closeSideBar = () => {
    setActiveEditparticipants(null);
    setOpenSideBar(false);
  };

  const schema = yup.object({
    firstName: yup
      .string()
      .trim()
      .min(3, 'mindestens 3 Zeichen')
      .max(32, 'Maximal 32 Zeichen zulässig')
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    lastName: yup
      .string()
      .trim()
      .min(3, 'mindestens 3 Zeichen')
      .max(32, 'Maximal 32 Zeichen zulässig')
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),

    role: yup
      .string()
      .trim()
      .min(2, 'mindestens 2 Zeichen')
      .max(50, 'Maximal 50 Zeichen zulässig')
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),

    email: yup
      .string()
      .trim()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),

    phone: yup
      .string()
      .trim()
      .matches(/^[0-9+\-\s()]+$/, <Translations text="ERRORS.PHONE_ONLY_NUMBER" />)
      .min(8, 'mindestens 8 Zeichen')
      .max(20, 'Maximal 20 Zeichen zulässig')
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />),

    shortCode: yup
      .string()
      .trim()
      .uppercase()
      .min(2, 'mindestens 2 Zeichen')
      .max(3, 'Maximal 3 Zeichen zulässig')
      .matches(/^[A-Z]+$/, 'Es werden nur Buchstaben akzeptiert')
  });

  const formik = useFormik({
    initialValues: {
      firstName: activeEditparticipants?.firstName || '',
      lastName: activeEditparticipants?.lastName || '',
      role: activeEditparticipants?.role || '',
      email: activeEditparticipants?.email || '',
      phone: activeEditparticipants?.phone || '',
      shortCode: activeEditparticipants?.shortCode || ''
    },
    validationSchema: schema,
    onSubmit: (values) => {
      debugger;
      if (activeEditparticipants?._id) {
        updateForm(values);
      } else {
        onSubmit(values);
      }
    }
  });

  const selectFormik = useFormik({
    initialValues: {
      participants: {}
    },
    onSubmit: (values) => {
      submitParticipants(values);
    }
  });

  const submitParticipants = async (values) => {
    try {
      setParticipantSaving(true);
      let res = await postParticipantsApi(id, values.participants);
      if (res && res.success) {
        dispatch(setParticipantLoading(true));
        toast.success('Die Änderung wurde erfolgreich aktualisiert');
      } else {
        toast.error('Der Benutzerwechsel ist fehlgeschlagen');
      }
    } catch (error) {
      console.log(error);
    } finally {
      setParticipantSaving(false);
    }
  };

  useEffect(() => {
    formik.setFieldValue('firstName', activeEditparticipants?.firstName);
    formik.setFieldValue('lastName', activeEditparticipants?.lastName);
    formik.setFieldValue('role', activeEditparticipants?.role);
    formik.setFieldValue('email', activeEditparticipants?.email);
    formik.setFieldValue('phone', activeEditparticipants?.phone);
    formik.setFieldValue('shortCode', activeEditparticipants?.shortCode);
  }, [activeEditparticipants]);

  const onSubmit = async (values) => {
    try {
      setSaveLoading(true);
      let fullName = values?.firstName + ' ' + values?.lastName;
      let res = await createCompanyUserApi({ ...values, name: fullName });
      if (res && res.success) {
        console.log(res?.data);
        setParticipants((prev) => [...prev, res.data]);
        setShowRoleForm(false);
        closeSideBar();
      } else {
        toast.error('Die Beteiligten konnten nicht hinzugefügt werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnten nicht hinzugefügt werden');
    } finally {
      setSaveLoading(false);
    }
  };
  const updateForm = async (values) => {
    try {
      setSaveLoading(true);
      let res = await updateCompanyUserApi(activeEditparticipants?._id, values);
      if (res && res.success) {
        console.log(res?.data);
        setParticipants((prev) =>
          prev.map((item) =>
            item._id === activeEditparticipants?._id
              ? { ...activeEditparticipants, ...values }
              : item
          )
        );
        setShowRoleForm(false);
        setActiveEditparticipants(null);
        closeSideBar();
      } else {
        toast.error('Die Beteiligten konnten nicht hinzugefügt werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnten nicht hinzugefügt werden');
    } finally {
      setSaveLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      setDLoading((prev) => ({ ...prev, [id]: true }));
      let res = await removeCompanyUserApi(id);
      if (res && res.success) {
        console.log(res?.data);
        setParticipants((prev) => prev.filter((item) => item._id !== id));
      } else {
        toast.error('Die Teilnehmer konnten nicht gelöscht werden');
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.message || 'Somthing went wrong');
    } finally {
      setDLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  const getUsersList = async () => {
    try {
      let res = await getCompanyUserListApi();
      if (res && res.success) {
        setParticipants(res.data?.docs);
        setShowRoleForm(false);
        if (from === 'easyDocs') {
          getParticipantsList();
        }
      } else {
        toast.error('Die Beteiligten konnte nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnte nicht abgerufen werden');
    } finally {
      setLoading(false);
    }
  };
  const getParticipantsList = async () => {
    try {
      let res = await getParticipantsApi(id);
      if (res && res.success) {
        console.log(res);
        setSelectedParticipants(res?.data);
      } else {
        toast.error('Die Beteiligten konnte nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnte nicht abgerufen werden');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (selectedParticipants && Array.isArray(selectedParticipants)) {
      console.log(selectedParticipants);
      selectedParticipants.map((item) => {
        selectFormik.setFieldValue(`participants.${item?.role}`, item?._id);
      });
    }
  }, [selectedParticipants]);

  useEffect(() => {
    getUsersList();
  }, []);

  return (
    <div className={styles.modal}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          {/* <div className={styles.headerIcon}>👥</div> */}

          <div>
            <div>
              {' '}
              <Typography className={styles.title} as="h6">
                {from === 'easyDocs' ? (
                  <Translations text="EASY_DOCS.COMPANY_USER.TITLE" />
                ) : (
                  <Translations text="EASY_DOCS.COMPANY_USER.TITLE_2" />
                )}
              </Typography>
            </div>

            <div>
              <Typography className={styles.subtitle} as="p">
                <Translations text="EASY_DOCS.COMPANY_USER.SUBTITLE" />
              </Typography>
            </div>
          </div>
        </div>

        {from === 'easyDocs' ? (
          <button className={styles.closeBtn} onClick={close}>
            ✕
          </button>
        ) : (
          <button className={styles.addBtn} onClick={() => setOpenSideBar(true)}>
            <span>＋</span>
            <Translations text="EASY_DOCS.COMPANY_USER.ADD_PARTICIPANT" />
          </button>
        )}
      </div>
      {loading && (
        <div className={styles.container}>
          <div className={styles.emptyState}>
            <CircularProgress />
          </div>
        </div>
      )}
      {!showRoleForm && !loading && Array.isArray(participants) && participants.length === 0 && (
        <EmptyParticipantsState />
      )}
      {!showRoleForm &&
        from === 'settings' &&
        !loading &&
        Array.isArray(participants) &&
        participants.length > 0 && (
          <ShowParticipants
            participants={participants}
            edit={handleEdit}
            onDelete={onDelete}
            loading={dloading}
          />
        )}

      {/* Body */}
      {showRoleForm && (
        <div className={styles.body}>
          <CompanyUserForm
            formik={formik}
            close={handleHideForm}
            saveLoading={saveLoading}
            from={from}
          />
        </div>
      )}

      {/* Footer */}
      {from === 'easyDocs' && !showRoleForm && (
        <form
          style={{ display: 'flex', flexDirection: 'column', flex: '1 1 0%' }}
          onSubmit={selectFormik.handleSubmit}>
          <ParticipantSelectionForm
            participants={participants}
            formik={selectFormik}
            selected={selectedParticipants}
            loading={participantSaving}
          />

          <div className={styles.footer}>
            <button className={styles.addBtn} onClick={() => setShowRoleForm(true)} type="button">
              <span>＋</span>
              <Translations text="EASY_DOCS.COMPANY_USER.ADD_PARTICIPANT" />
            </button>

            <div className={styles.footerActions}>
              <button className={styles.secondaryBtn} onClick={close} type="button">
                <Translations text="COMMON.CANCEL" />
              </button>

              <button className={styles.primaryBtn} type="submit" disabled={participantSaving}>
                Speichern{' '}
                {participantSaving && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
              </button>
            </div>
          </div>
        </form>
      )}
      <MuiDrawer open={openSideBar} onClose={() => setOpenSideBar(false)}>
        <CompanyUserForm
          formik={formik}
          close={closeSideBar}
          saveLoading={saveLoading}
          from={from}
        />
      </MuiDrawer>
    </div>
  );
}

function EmptyParticipantsState() {
  return (
    <div className={styles.container}>
      <div className={styles.emptyState}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className={styles.icon}>
          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />

          <circle cx="9" cy="7" r="4" />

          <path d="M23 21v-2a4 4 0 00-3-3.87" />

          <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>

        <div>
          <Typography as="p" className={styles.title}>
            <Translations text="EASY_DOCS.COMPANY_USER.EMPTY_TITLE" />
          </Typography>
        </div>

        <div>
          <Typography as="p" className={styles.title}>
            <Translations text="EASY_DOCS.COMPANY_USER.EMPTY_SUBTITLE" />
          </Typography>
        </div>
      </div>
    </div>
  );
}
function ShowParticipants({ participants, edit, onDelete, loading }) {
  return (
    <div className={styles.container}>
      {/* Show participant */}
      {participants.map((participant) => {
        return (
          <ParticipantCard
            key={participant?.email}
            initials={participant?.shortCode}
            name={participant?.name}
            role={participant?.role}
            email={participant?.email}
            onEdit={edit}
            item={participant}
            onDelete={onDelete}
            loading={loading}
          />
        );
      })}
    </div>
  );
}

function ParticipantCard({
  initials = 'NP',
  name = 'noter person',
  role = 'noter',
  email = 'noter@gmail.com',
  avatarColor = 'rgb(26 131 203)',
  onEdit,
  onDelete,
  item,
  loading
}) {
  return (
    <div className={styles.card}>
      {/* Avatar */}
      <div
        className={styles.avatar}
        style={{
          background: avatarColor
        }}>
        <span className={styles.initials}>{initials}</span>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.name}>{name}</div>

        <div className={styles.meta}>
          {role} · {email}
        </div>
      </div>

      {/* Edit */}
      <button onClick={() => onEdit(item)} className={styles.editBtn}>
        <Translations text="INVITES.EDIT" />
      </button>

      {/* Delete */}
      <button
        onClick={() => onDelete(item?._id)}
        className={styles.deleteBtn}
        disabled={loading?.[item?._id]}>
        {loading?.[item?._id] ? (
          <CircularProgress size={14} />
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className={styles.deleteIcon}>
            <polyline points="3 6 5 6 21 6" />

            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" />
          </svg>
        )}
      </button>
    </div>
  );
}

function ParticipantSelectionForm({ participants, formik, selected, loading }) {
  const groupedParticipants = participants.reduce((acc, item) => {
    const role = item.role || 'OTHERS';

    if (!acc[role]) {
      acc[role] = [];
    }

    acc[role].push(item);

    return acc;
  }, {});

  return (
    <div className={styles.container}>
      {/* Show participant */}

      {Object.keys(groupedParticipants).map((group, i) => {
        return (
          <Box mb={4}>
            <Typography as="p" variant="p" className="form-label">
              {companyUserEnum[group]}
            </Typography>
            <FormControl fullWidth>
              <Select
                size="small"
                name={`participants.${group}`}
                value={formik.values?.participants?.[group] || ''}
                onChange={(e) => formik.setFieldValue(`participants.${group}`, e.target.value)}>
                {groupedParticipants[group] &&
                  Array.isArray(groupedParticipants[group]) &&
                  groupedParticipants[group].map((item) => {
                    // let active = selected.find((a) => a.participantId === item?._id);
                    return (
                      <MenuItem key={item?._id} value={item?._id}>
                        {item?.name} ({item?.email})
                      </MenuItem>
                    );
                  })}
              </Select>
            </FormControl>
          </Box>
          // <ParticipantCard
          //   key={participant?.email}
          //   initials={participant?.shortCode}
          //   name={participant?.name}
          //   role={participant?.role}
          //   email={participant?.email}
          //   onEdit={edit}
          //   item={participant}
          //   onDelete={onDelete}
          //   loading={loading}
          // />
        );
      })}
    </div>
  );
}
