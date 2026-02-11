import  { useState, FC } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  TextField,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import axios, { AxiosError } from "axios";

interface CustomizedDialogsProps {
  toggleView: (value: boolean) => void;
}

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialogContent-root": {
    padding: theme.spacing(2),
  },
  "& .MuiDialogActions-root": {
    padding: theme.spacing(1),
  },
  "& .MuiPaper-root": {
    width: 600,
    maxWidth: "90vw",
    height: 500,
    maxHeight: "90vh",
    borderRadius: 12,
  },
}));

const CustomizedDialogs: FC<CustomizedDialogsProps> = ({ toggleView }) => {
  const [open, setOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [transcriptsData, setTranscriptsData] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleClickOpen = () => setOpen(true);

  const handleClose = () => {
    if (!isLoading) {
      setOpen(false);
      setError("");
    }
  };

  const handleAdd = async () => {
    if (!transcriptsData.trim()) {
      setError("Please enter valid transcripts.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await axios.post(
        "http://localhost:5000/api/process",
        { text: transcriptsData.trim() },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
          },
        }
      );

      if (response.status === 200) {
        setTranscriptsData("");
        setOpen(false);
        toggleView(true);
      }
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      setError(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button variant="outlined" onClick={handleClickOpen}>
        Add Transcripts
      </Button>

      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby="customized-dialog-title"
        open={open}
      >
        <DialogTitle sx={{ m: 0, p: 2 }}>
          Enter Transcripts
          <IconButton
            aria-label="close"
            onClick={handleClose}
            disabled={isLoading}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <TextField
            fullWidth
            label="Transcripts"
            placeholder="Enter valid transcripts"
            multiline
            minRows={13}
            maxRows={20}
            value={transcriptsData}
            onChange={(e) => setTranscriptsData(e.target.value)}
            disabled={isLoading}
            error={!!error}
            helperText={error}
          />
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleAdd}
            disabled={isLoading}
            variant="contained"
          >
            {isLoading ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Analyzing...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
};

export default CustomizedDialogs;
