import React, { useEffect, useState } from 'react';

// MUI
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  IconButton,
  Chip,
  Collapse,
  Divider,
  Skeleton,
  CircularProgress
} from '@mui/material';

// Icons
import {
  NotesOutlined,
  ExpandLess,
  ExpandMore,
  DeleteOutline,
  WarningAmberOutlined,
  ChatBubbleOutline
} from '@mui/icons-material';

// Your API
import api from 'src/services/api';
import { createNoteApi, deleteNoteApi, getNotesApi } from '@/services/api/private/Customer';
import Translations from '@/layouts/components/Translations';
import { useTranslation } from 'react-i18next';
import DialogAlert from '@/views/components/DialogAlert';

const CustomerNotes = ({ customerId }) => {
  const [notes, setNotes] = useState([]);
  const [type, setType] = useState('GENERAL');
  const [text, setText] = useState('');
  const [hideForm, setHideForm] = useState(true);
  const [expanded, setExpanded] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteConfirmation, setDeleteConfermation] = useState(false);
  const [activeNote, setActiveNote] = useState(null);
  const { t } = useTranslation();
  /**
   * Get notes
   */
  const getNotes = async () => {
    if (!customerId) return;

    try {
      setLoading(true);

      const response = await getNotesApi(customerId);
      console.log('response', response);

      setNotes(response?.data || []);
    } catch (error) {
      console.error('Failed to load customer notes:', error);
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create note
   */
  const createNote = async () => {
    if (!text.trim() || saving) return;

    try {
      setSaving(true);

      const response = await createNoteApi(customerId, {
        '@type': type,
        text: text.trim()
      });

      const newNote = response?.data;

      if (newNote) {
        setNotes((prev) => [newNote, ...prev]);
      }

      setText('');
      setType('OTHER');
    } catch (error) {
      console.error('Failed to create note:', error);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Delete note
   */
  const deleteNote = async (noteId) => {
    
    if (!noteId || deleting) return;

    try {
      setDeleting(noteId);

      await deleteNoteApi(customerId, noteId);

      setNotes((prev) => prev.filter((note) => note._id !== noteId));
      handlecloseDeleteConfirmation()
    } catch (error) {
      console.error('Failed to delete note:', error);
    } finally {
      setDeleting(null);
    }
  };

  /**
   * Cancel
   */
  const handleCancel = () => {
    setText('');
    setType('OTHER');
    setHideForm(true);
  };

  const handleShowForm = () => {
    setHideForm(false);
  };

  /**
   * Initials
   */
  const getInitials = (name) => {
    if (!name) return '--';

    return name
      .trim()
      .split(/\s+/)
      .map((item) => item[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  /**
   * Type label
   */
  const getTypeLabel = (type) => {
    switch (type) {
      case 'WARNING':
        return <Translations text="CUSTOMERS.NOTES.WARNING" />;

      case 'INFO':
        return 'Info';

      default:
        return <Translations text="CUSTOMERS.NOTES.OTHER" />;
    }
  };

  /**
   * Type styling
   */
  const getTypeStyle = (type) => {
    switch (type) {
      case 'WARNING':
        return {
          color: '#b45309',
          backgroundColor: '#fff7d6'
        };

      case 'INFO':
        return {
          color: '#1976d2',
          backgroundColor: '#eaf3ff'
        };

      default:
        return {
          color: '#555',
          backgroundColor: '#f1f1f1'
        };
    }
  };

  /**
   * Date formatting
   */
  const formatDate = (date) => {
    if (!date) return '';

    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  /**
   * Load notes
   */
  useEffect(() => {
    getNotes();
  }, [customerId]);

  const warningCount = notes.filter((note) => note['@type'] === 'WARNING').length;
  const totalCount = notes && Array.isArray(notes) && notes.length;

  const handlecloseDeleteConfirmation = () => {
    setActiveNote(null);
    setDeleteConfermation(false);
  };
  const handleOpenDeleteConfirmation = (note) => {
    setActiveNote(note);
    setDeleteConfermation(true);
  };

  /**
   * Skeleton
   */
  const renderSkeleton = () => {
    return (
      <Box>
        {[1, 2].map((item) => (
          <Box
            key={item}
            sx={{
              display: 'flex',
              gap: 1,
              py: 1
            }}>
            <Skeleton variant="rounded" width={28} height={28} />

            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  mb: 0.5
                }}>
                <Skeleton variant="rounded" width={65} height={20} />

                <Skeleton width={100} height={18} />
              </Box>

              <Skeleton width="85%" height={18} />

              <Skeleton width="55%" height={18} />
            </Box>

            <Skeleton variant="circular" width={24} height={24} />
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <>
      <Card
        variant="outlined"
        sx={{
          width: '100%',
          borderRadius: 1.5,
          boxShadow: 'none',
          borderColor: '#ddd'
        }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 1.5,
            py: 1
          }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.8
            }}>
            <NotesOutlined
              sx={{
                fontSize: 18,
                color: 'text.secondary'
              }}
            />

            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600
              }}>
              <Translations text="CUSTOMERS.NOTES.NOTES" />
            </Typography>
          </Box>
          <Box ml="auto">
            {loading ? (
              <Skeleton variant="rounded" width={30} height={24} />
            ) : (
              <Box ml={'auto'} sx={{ display: 'flex', alignItems: 'center', gap: '0.8' }}>
                {warningCount > 0 && (
                  <Chip
                    size="small"
                    icon={
                      <WarningAmberOutlined
                        sx={{
                          fontSize: '12px !important'
                        }}
                      />
                    }
                    label={warningCount}
                    sx={{
                      height: 24,
                      backgroundColor: '#fff1c7',
                      color: '#b7791f',
                      fontSize: 11,

                      '& .MuiChip-icon': {
                        color: '#b7791f'
                      }
                    }}
                  />
                )}
                {totalCount > 0 && (
                  <Typography as="span" fontSize={11} ml={2}>
                    {totalCount}
                  </Typography>
                )}
              </Box>
            )}
          </Box>

          <IconButton size="small" onClick={() => setExpanded((prev) => !prev)}>
            {expanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
          </IconButton>
        </Box>

        <Collapse in={expanded}>
          <CardContent
            sx={{
              pt: 0,
              px: 1.5,
              pb: 1.5
            }}>
            {/* Type */}
            {hideForm ? (
              <>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ marginBottom: '8px' }}
                  onClick={handleShowForm}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 16 16"
                    style={{ marginRight: '8px' }}>
                    <path d="M0 0h16v16H0z" fill="none" />
                    <path
                      fill="currentColor"
                      d="M8 1a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2H9v5a1 1 0 1 1-2 0V9H2a1 1 0 0 1 0-2h5V2a1 1 0 0 1 1-1"
                    />
                  </svg>
                  <Translations text="CUSTOMERS.NOTES.ADD_NOTE" />
                </Button>
              </>
            ) : (
              <Box>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id="note-type-label">
                    <Translations text="CUSTOMERS.NOTES.TYPE" />
                  </InputLabel>

                  <Select
                    labelId="note-type-label"
                    value={type}
                    label={`${t('CUSTOMERS.NOTES.TYPE')}`}
                    onChange={(event) => setType(event.target.value)}>
                    <MenuItem value="OTHER">
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}>
                        <ChatBubbleOutline
                          sx={{
                            fontSize: 16,
                            color: 'text.secondary'
                          }}
                        />
                        <Translations text="CUSTOMERS.NOTES.OTHER" />
                      </Box>
                    </MenuItem>

                    <MenuItem value="WARNING">
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}>
                        <WarningAmberOutlined
                          sx={{
                            fontSize: 16,
                            color: '#b7791f'
                          }}
                        />
                        <Translations text="CUSTOMERS.NOTES.WARNING" />
                      </Box>
                    </MenuItem>

                    <MenuItem value="INFO">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16px"
                        height="16px"
                        viewBox="0 0 1024 1024"
                        style={{ color: '#1A83CB', marginRight: '6px' }}>
                        <path d="M0 0h1024v1024H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448s448-200.6 448-448S759.4 64 512 64m0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372s372 166.6 372 372s-166.6 372-372 372"
                        />
                        <path
                          fill="currentColor"
                          d="M464 336a48 48 0 1 0 96 0a48 48 0 1 0-96 0m72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8"
                        />
                      </svg>
                      Info
                    </MenuItem>
                  </Select>
                </FormControl>

                {/* Text */}
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  placeholder={t('CUSTOMERS.NOTES.NOTE')}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  size="small"
                  sx={{
                    mb: 1,

                    '& .MuiInputBase-root': {
                      alignItems: 'flex-start'
                    }
                  }}
                />

                {/* Actions */}
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1.5
                  }}>
                  <Button
                    variant="contained"
                    size="small"
                    disabled={!text.trim() || saving}
                    onClick={createNote}
                    sx={{
                      textTransform: 'none',
                      boxShadow: 'none'
                    }}>
                    {saving ? <CircularProgress size={18} /> : <Translations text="COMMON.SAVE" />}
                  </Button>

                  <Button
                    variant="text"
                    size="small"
                    onClick={handleCancel}
                    sx={{
                      textTransform: 'none'
                    }}>
                    <Translations text="COMMON.CANCEL" />
                  </Button>
                </Box>
              </Box>
            )}

            {/* Existing Notes */}
            {loading ? (
              renderSkeleton()
            ) : notes.length > 0 ? (
              <Box mt={3}>
                {notes.map((note, index) => {
                  const typeStyle = getTypeStyle(note['@type']);

                  return (
                    <React.Fragment key={note._id}>
                      {index > 0 && <Divider sx={{ my: 1.2 }} />}

                      <Box
                        sx={{
                          display: 'flex',
                          gap: 2,
                          py: 0.5
                        }}>
                        {/* Avatar */}
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            minWidth: 28,
                            borderRadius: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#fff0bd',
                            color: '#b7791f',
                            fontSize: 11,
                            fontWeight: 600
                          }}>
                          {getInitials(note.autorName)}
                        </Box>

                        {/* Content */}
                        <Box
                          sx={{
                            flex: 1,
                            minWidth: 0
                          }}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.8,
                              flexWrap: 'wrap'
                            }}>
                            <Chip
                              label={getTypeLabel(note['@type'])}
                              size="small"
                              sx={{
                                height: 20,
                                borderRadius: 0.8,
                                fontSize: 10,
                                fontWeight: 600,
                                color: typeStyle.color,
                                backgroundColor: typeStyle.backgroundColor
                              }}
                            />

                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.disabled',
                                fontSize: 10
                              }}>
                              {formatDate(note.createdAt)}
                            </Typography>
                          </Box>

                          <Typography
                            variant="body2"
                            sx={{
                              mt: 2,
                              fontSize: 13,
                              color: 'text.primary',
                              wordBreak: 'break-word'
                            }}>
                            {note.text}
                          </Typography>
                        </Box>

                        {/* Delete */}
                        <IconButton
                          size="small"
                          disabled={deleting === note._id}
                          onClick={() => handleOpenDeleteConfirmation(note)}
                          sx={{
                            alignSelf: 'flex-start',
                            color: 'text.disabled',

                            '&:hover': {
                              color: 'error.main'
                            }
                          }}>
                          {deleting === note._id ? (
                            <Skeleton variant="circular" width={17} height={17} />
                          ) : (
                            <DeleteOutline
                              sx={{
                                fontSize: 17
                              }}
                            />
                          )}
                        </IconButton>
                      </Box>
                    </React.Fragment>
                  );
                })}
              </Box>
            ) : (
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  textAlign: 'center',
                  color: 'text.disabled',
                  py: 1
                }}>
                <Translations text="CUSTOMERS.NOTES.NO_NOTE" />
              </Typography>
            )}
          </CardContent>
        </Collapse>
      </Card>
      <DialogAlert
        title={<Translations text="OFFERS.DELETE_TITLE" />}
        subtitle={<Translations text="OFFERS.DELETE_SUBTITLE" />}
        open={deleteConfirmation}
        close={() => handlecloseDeleteConfirmation(false)}
        primaryBtnText={<Translations text="OFFERS.CONTINUE" />}
        action={() => deleteNote(activeNote._id)}
      />
    </>
  );
};

export default CustomerNotes;
