import React, { useState } from 'react';
import TaskGraph from './TaskGraph';
import './App.css';
import { Button, Typography } from '@mui/material';
import CustomizedDialogs from './Modal';
import Table from './Table';

const App: React.FC = () => {
  const [isTableView, setIsTableView] = useState<boolean>(true);
const [graphId, setGraphId] = useState<string | null>(null);

  const toggleView = () => {
    setIsTableView((prev) => !prev);
  };

  const tableOptions = (data: string) => {
    setGraphId(data);
    setIsTableView((prev) => !prev);
  }

  return (
    <div className="App">
      <Typography variant="h4" gutterBottom>
        Task Dependency Graph
      </Typography>

      <CustomizedDialogs toggleView={toggleView} />
      &nbsp;&nbsp;

      <Button variant="outlined" onClick={toggleView}>
        Transcripts List
      </Button>

      {isTableView ? <Table tableOptions={tableOptions} /> : <TaskGraph graphId={graphId} />}
    </div>
  );
};

export default App;
