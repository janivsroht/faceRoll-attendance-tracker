import React, { useState, useEffect } from 'react';
import { FiSearch, FiDownload, FiUserX, FiUserCheck, FiCalendar, FiClock, FiGrid, FiList, FiAlertCircle } from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { WeeklyTrendChart, RatioDonutChart } from '../components/Charts';
import { TableRowSkeleton } from '../components/Skeleton';

export default function Dashboard() {
  const { currentCourse, students, attendanceHistory, setAttendanceHistory, triggerToast } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [time, setTime] = useState(new Date());

  // Set default date to today when component mounts
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    setSelectedDate(todayStr);
  }, []);

  // Live real-time clock synchronization
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter attendance records by selected date
  const dateRecords = attendanceHistory.filter(record => record.date === selectedDate);
  const presentStudentIds = dateRecords.filter(r => r.status === 'present').map(r => r.student_id);

  // Compile table list combining Student list + Attendance records on selectedDate
  const listData = students.map(student => {
    const attRecord = dateRecords.find(r => r.student_id === student.id);
    return {
      ...student,
      status: attRecord ? attRecord.status : 'absent',
      confidence: attRecord ? attRecord.confidence_score : null,
      recordId: attRecord ? attRecord.id : null,
    };
  });

  // Apply search query filter
  const filteredListData = listData.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.roll_number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Compute metrics
  const totalStudents = students.length;
  const presentCount = listData.filter(s => s.status === 'present').length;
  const absentCount = totalStudents - presentCount;
  const attendanceRate = totalStudents > 0 ? Math.round((presentCount / totalStudents) * 100) : 0;

  // Toggle manual override status
  const toggleAttendanceStatus = (item) => {
    const today = selectedDate;
    
    // Create copy of attendance history to modify
    let newHistory = [...attendanceHistory];
    
    const existingIndex = newHistory.findIndex(r => r.student_id === item.id && r.date === today);

    if (existingIndex !== -1) {
      // Record exists, toggle status
      const updatedRecord = {
        ...newHistory[existingIndex],
        status: newHistory[existingIndex].status === 'present' ? 'absent' : 'present',
        confidence_score: newHistory[existingIndex].status === 'present' ? null : 1.0 // Manual marked is 100% confident
      };
      newHistory[existingIndex] = updatedRecord;
      triggerToast(`Manual override: Changed ${item.name} to ${updatedRecord.status}.`, 'info');
    } else {
      // Record does not exist, create new one
      const newRecord = {
        id: Math.floor(Math.random() * 100000),
        student_id: item.id,
        course_id: currentCourse?.id || 0,
        date: today,
        status: 'present',
        confidence_score: 1.0
      };
      newHistory.push(newRecord);
      triggerToast(`Manual override: Marked ${item.name} as present.`, 'success');
    }
    
    setAttendanceHistory(newHistory);
  };

  // Export CSV Excel Report
  const exportCSV = () => {
    if (!currentCourse) return;
    
    const headers = ['Student ID', 'Roll Number', 'Name', 'Date', 'Status', 'Confidence Score'];
    const rows = listData.map(s => [
      s.id,
      s.roll_number,
      s.name,
      selectedDate,
      s.status.toUpperCase(),
      s.confidence ? `${Math.round(s.confidence * 100)}%` : 'N/A'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `FaceRoll_Attendance_${currentCourse.name.replace(/\s+/g, '_')}_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast('Roster Excel/CSV exported successfully!', 'success');
  };

  // Export PDF / Class Roster Log text file
  const exportPDF = () => {
    if (!currentCourse) return;

    let content = `======================================================\n`;
    content += `         FACEROLL AI ATTENDANCE ROSTER REPORT        \n`;
    content += `======================================================\n\n`;
    content += `Course:     ${currentCourse.name}\n`;
    content += `Date:       ${selectedDate}\n`;
    content += `Roster Size: ${totalStudents} Students Enrolled\n`;
    content += `Present:     ${presentCount}\n`;
    content += `Absent:      ${absentCount}\n`;
    content += `Rate:        ${attendanceRate}%\n\n`;
    content += `------------------------------------------------------\n`;
    content += `ROLL NUMBER   | STUDENT NAME         | STATUS  | CONF  \n`;
    content += `------------------------------------------------------\n`;
    
    listData.forEach(s => {
      const roll = s.roll_number.padEnd(13);
      const name = s.name.padEnd(20);
      const status = s.status.toUpperCase().padEnd(7);
      const conf = s.confidence ? `${Math.round(s.confidence * 100)}%` : 'N/A';
      content += `${roll} | ${name} | ${status} | ${conf}\n`;
    });
    content += `------------------------------------------------------\n`;
    content += `Report generated on: ${new Date().toLocaleString()}\n`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Roster_${currentCourse.name.replace(/\s+/g, '_')}_${selectedDate}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast('Roster PDF/TXT Report exported successfully!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Welcome & Live clock bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass-card p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Classroom Overview
          </h1>
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
            {currentCourse ? currentCourse.name : 'Select or create a course to start tracking'}
          </p>
        </div>

        {/* Live digital clock widget */}
        <div className="flex flex-wrap items-center gap-3.5 bg-slate-100/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 px-4 py-2.5 rounded-2xl">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <FiCalendar className="text-brand-500 w-4 h-4" />
            {time.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
          <div className="w-px h-4 bg-slate-200 dark:bg-slate-800"></div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
            <FiClock className="text-indigo-500 w-4 h-4" />
            {time.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>

      {/* KPI statistics cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        
        <div className="glass-card p-6 bg-gradient-to-tr from-brand-600/5 to-indigo-600/5 dark:from-brand-600/10 dark:to-indigo-600/10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Enrolled Students
            </span>
            <span className="p-2 bg-brand-500/10 rounded-xl text-brand-600 dark:text-brand-400">
              <FiList className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {totalStudents}
          </h2>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Active enrolled in roster
          </p>
        </div>

        <div className="glass-card p-6 bg-gradient-to-tr from-emerald-600/5 to-teal-600/5 dark:from-emerald-600/10 dark:to-teal-600/10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Present Today
            </span>
            <span className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
              <FiUserCheck className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {presentCount}
          </h2>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Matched via camera AI
          </p>
        </div>

        <div className="glass-card p-6 bg-gradient-to-tr from-rose-600/5 to-orange-600/5 dark:from-rose-600/10 dark:to-orange-600/10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Absent Today
            </span>
            <span className="p-2 bg-rose-500/10 rounded-xl text-rose-600 dark:text-rose-400">
              <FiUserX className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {absentCount}
          </h2>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Missing from roster
          </p>
        </div>

        <div className="glass-card p-6 bg-gradient-to-tr from-indigo-600/5 to-violet-600/5 dark:from-indigo-600/10 dark:to-violet-600/10">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Attendance Rate
            </span>
            <span className="p-2 bg-indigo-500/10 rounded-xl text-indigo-600 dark:text-indigo-400">
              <FiGrid className="w-4 h-4" />
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight font-mono">
            {attendanceRate}%
          </h2>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Present vs Enrolled ratio
          </p>
        </div>

      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Weekly trend bar chart */}
        <div className="lg:col-span-8 glass-card p-6">
          <WeeklyTrendChart history={attendanceHistory} students={students} />
        </div>
        
        {/* Donut chart for Present/Absent ratio */}
        <div className="lg:col-span-4 glass-card p-6 flex flex-col justify-between">
          <RatioDonutChart present={presentCount} absent={absentCount} />
        </div>
      </div>

      {/* Roster database table controls & actions */}
      <div className="glass-card overflow-hidden">
        
        {/* Table header menu controls */}
        <div className="p-6 border-b border-slate-200/50 dark:border-slate-800/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/30 dark:bg-slate-900/10">
          
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search input field */}
            <div className="relative flex items-center w-full sm:w-64">
              <FiSearch className="absolute left-3 text-slate-400 dark:text-slate-500 w-4 h-4" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/30 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-slate-800 dark:text-slate-200"
              />
            </div>
            
            {/* Date filter selector */}
            <div className="relative flex items-center w-full sm:w-44">
              <FiCalendar className="absolute left-3 text-slate-400 dark:text-slate-500 w-4 h-4 pointer-events-none" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if(e.target.value) setSelectedDate(e.target.value);
                }}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-950/30 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Export Report options */}
          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <button
              onClick={exportPDF}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-bold rounded-xl text-slate-600 dark:text-slate-300 transition-colors"
            >
              <FiDownload className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-tr from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-sm transition-all"
            >
              <FiDownload className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>

        </div>

        {/* Database Roster list grid/table */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 dark:bg-slate-900/20 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-200/50 dark:border-slate-800/40">
                <th className="py-3.5 pl-6 pr-4">Student Details</th>
                <th className="py-3.5 px-4">Roll Number</th>
                <th className="py-3.5 px-4">Confidence</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
              {filteredListData.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-slate-400 dark:text-slate-500">
                    <FiAlertCircle className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                    <span className="text-xs font-semibold uppercase tracking-wider block">No student logs found</span>
                    <p className="text-[10px] text-slate-400 dark:text-slate-600 mt-0.5">Please scan attendance or register students for this course.</p>
                  </td>
                </tr>
              ) : (
                filteredListData.map((item, index) => {
                  const isPresent = item.status === 'present';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                      {/* Avatar & Name */}
                      <td className="py-4 pl-6 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 text-white font-bold text-xs flex items-center justify-center uppercase shadow-sm">
                            {item.name.slice(0, 2)}
                          </div>
                          <div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 block">
                              {item.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-semibold block">
                              ID: #{item.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Roll Number */}
                      <td className="px-4 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">
                        {item.roll_number}
                      </td>

                      {/* Matching Confidence Score */}
                      <td className="px-4 py-4">
                        {isPresent ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              {item.confidence ? `${Math.round(item.confidence * 100)}%` : '100%'}
                            </span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">
                              Match
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-600 font-semibold">
                            N/A
                          </span>
                        )}
                      </td>

                      {/* Status Pills */}
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isPresent 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isPresent ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                          {item.status}
                        </span>
                      </td>

                      {/* Action buttons (Manual toggle) */}
                      <td className="py-4 pl-4 pr-6 text-right">
                        <button
                          onClick={() => toggleAttendanceStatus(item)}
                          className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                            isPresent
                              ? 'border-rose-500/20 bg-rose-500/5 hover:bg-rose-500 text-rose-600 hover:text-white dark:hover:bg-rose-500/20'
                              : 'border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500 text-emerald-600 hover:text-white dark:hover:bg-emerald-500/20'
                          }`}
                          title="Override roster status"
                        >
                          {isPresent ? 'Mark Absent' : 'Mark Present'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
