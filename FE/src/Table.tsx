import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  CircularProgress,
} from "@mui/material";

// -----------------------
// Types
// -----------------------
interface RowData {
  id: string;
  text_preview: string;
  total_tasks: number;
}

interface TranscriptApiResponse {
  transcripts: RowData[];
}

// -----------------------
// Props for Parent Callback
// -----------------------
interface DataTableProps {
  tableOptions: (id: string) => void;
}

// -----------------------
// Main Component
// -----------------------
const DataTable: React.FC<DataTableProps> = ({ tableOptions }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [fetchedData, setFetchedData] = useState<RowData[]>([]);

  const handleGet = async () => {
    try {
      setIsLoading(true);

      const apiUrl = "http://localhost:5000/api/transcript-list";

      const headers = {
        Authorization: "Bearer YOUR_ACCESS_TOKEN_HERE",
        Accept: "application/json",
        "User-Agent": "MyApp/1.0",
      };

      const response = await axios.get<TranscriptApiResponse>(apiUrl, { headers });

      if (response.status === 200) {
        setFetchedData(response.data.transcripts);
      } else {
        alert("Unexpected server response!");
      }
    } catch (error: any) {
      console.error("Error:", error?.response?.data || error.message);
      alert("Failed to fetch data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleGet();
  }, []);

  const redirect = (row: RowData) => {
    tableOptions(row.id);
  };

  return (
    <TableContainer component={Paper} sx={{ padding: 0 }}>
      <Button
        variant="contained"
        onClick={handleGet}
        disabled={isLoading}
        sx={{ marginBottom: 2 }}
      >
        {isLoading ? <CircularProgress size={20} /> : "Refresh Data"}
      </Button>

      <Table sx={{ minWidth: 650 }} aria-label="transcript table">
        <TableHead>
          <TableRow>
            <TableCell>Sr. No.</TableCell>
            <TableCell>Transcript</TableCell>
            <TableCell align="right">Total Tasks</TableCell>
            <TableCell align="right">Action</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {fetchedData.map((row, index) => (
            <TableRow key={row.id || index}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{row.text_preview}</TableCell>
              <TableCell align="right">{row.total_tasks}</TableCell>
              <TableCell
                align="right"
                sx={{ cursor: "pointer", color: "blue" }}
                onClick={() => redirect(row)}
              >
                Graph
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
