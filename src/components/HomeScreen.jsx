import React, { useState } from 'react'
import { Search, RotateCcw, Plus, ChevronDown, ChevronRight, Mic, Play } from 'lucide-react'

const HomeScreen = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCases, setExpandedCases] = useState(new Set())
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Mock data for cases
  const cases = [
    {
      id: '29298',
      title: 'Case 29298',
      recordings: 4,
      creator: 'Andi Saputra',
      createdOn: '2025/04/30 00:00:00',
      status: 'Pending',
      recordingsList: [
        { id: '1202001', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' },
        { id: '1202002', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' },
        { id: '1202003', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' },
        { id: '1202004', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' }
      ]
    },
    {
      id: '39298',
      title: 'Case 39298',
      recordings: 3,
      creator: 'Andi Saputra',
      createdOn: '2025/04/30 00:00:00',
      status: 'Pending',
      recordingsList: [
        { id: '1202002', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' },
        { id: '1202003', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' },
        { id: '1202004', creator: 'Andi Saputra', createdOn: '2025/04/30 00:00:00', status: 'Pending' }
      ]
    },
    {
      id: '39492',
      title: 'Case 39492',
      recordings: 5,
      creator: 'Rizky Pratama',
      createdOn: '2025/04/29 14:30:00',
      status: 'Case Closed',
      recordingsList: []
    },
    {
      id: '93023',
      title: 'Case 93023',
      recordings: 6,
      creator: 'Sarah Johnson',
      createdOn: '2025/04/29 10:15:00',
      status: 'Case Closed',
      recordingsList: []
    },
    {
      id: '28882',
      title: 'Case 28882',
      recordings: 2,
      creator: 'Michael Chen',
      createdOn: '2025/04/28 16:45:00',
      status: 'Case Closed',
      recordingsList: []
    },
    {
      id: '93394',
      title: 'Case 93394',
      recordings: 3,
      creator: 'Andi Saputra',
      createdOn: '2025/04/28 09:20:00',
      status: 'Case Closed',
      recordingsList: []
    }
  ]

  const filteredCases = cases.filter(case_ => 
    case_.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    case_.creator.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const toggleCaseExpansion = (caseId) => {
    const newExpanded = new Set(expandedCases)
    if (newExpanded.has(caseId)) {
      newExpanded.delete(caseId)
    } else {
      newExpanded.add(caseId)
    }
    setExpandedCases(newExpanded)
  }

  const handleRecordingClick = (caseData, recordingData) => {
    onNavigate('review-transcript', caseData, recordingData)
  }

  const handleNewCase = () => {
    onNavigate('start-interrogation')
  }

  const handleCaseAnalysis = (caseData) => {
    onNavigate('case-analysis', caseData)
  }

  return (
    <div style={{ 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #fef3c7 100%)',
      minHeight: '100vh',
      padding: '24px'
    }}>
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>
            Case Management List
          </h1>
          <button 
            className="btn btn-primary"
            onClick={handleNewCase}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={20} />
            New Case
          </button>
        </div>

        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <input
            type="text"
            placeholder="Case Keywords"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input"
            style={{ flex: 1, maxWidth: '300px' }}
          />
          <button className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Search size={16} />
            Search
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => setSearchTerm('')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '30px' }}></th>
                <th>Case Title</th>
                <th>Recordings</th>
                <th>Creator</th>
                <th>Created On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.map((case_) => (
                <React.Fragment key={case_.id}>
                  <tr>
                    <td>
                      <button
                        onClick={() => toggleCaseExpansion(case_.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                      >
                        {expandedCases.has(case_.id) ? 
                          <ChevronDown size={16} /> : 
                          <ChevronRight size={16} />
                        }
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Play size={16} color="#6b7280" />
                        <span style={{ fontWeight: '500' }}>{case_.title}</span>
                      </div>
                    </td>
                    <td>{case_.recordings}</td>
                    <td>{case_.creator}</td>
                    <td>{case_.createdOn}</td>
                    <td>
                      <span className={`status-badge status-${case_.status.toLowerCase().replace(' ', '-')}`}>
                        {case_.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {case_.status === 'Pending' && (
                          <button 
                            className="btn btn-primary"
                            style={{ fontSize: '12px', padding: '4px 8px' }}
                            onClick={() => handleNewCase()}
                          >
                            + Rec
                          </button>
                        )}
                        <button 
                          className="btn btn-secondary"
                          style={{ fontSize: '12px', padding: '4px 8px' }}
                          onClick={() => handleCaseAnalysis(case_)}
                        >
                          Analysis
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedCases.has(case_.id) && case_.recordingsList.map((recording) => (
                    <tr key={recording.id} style={{ backgroundColor: '#f9fafb' }}>
                      <td></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '24px' }}>
                          <Mic size={16} color="#6b7280" />
                          <span>Recording {recording.id}</span>
                        </div>
                      </td>
                      <td>-</td>
                      <td>{recording.creator}</td>
                      <td>{recording.createdOn}</td>
                      <td>
                        <span className={`status-badge status-${recording.status.toLowerCase().replace(' ', '-')}`}>
                          {recording.status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-primary"
                          style={{ fontSize: '12px', padding: '4px 8px' }}
                          onClick={() => handleRecordingClick(case_, recording)}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <div>
            <span style={{ color: '#6b7280', fontSize: '14px' }}>
              Total {filteredCases.length} Items
            </span>
          </div>
          <div className="pagination-controls">
            <button 
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            {[1, 2, 3, 4, 5, 6, '...', 50].map((page, index) => (
              <button
                key={index}
                className={page === currentPage ? 'active' : ''}
                onClick={() => typeof page === 'number' && setCurrentPage(page)}
                disabled={page === '...'}
              >
                {page}
              </button>
            ))}
            <button 
              onClick={() => setCurrentPage(Math.min(50, currentPage + 1))}
              disabled={currentPage === 50}
            >
              Next
            </button>
            <select 
              value={itemsPerPage} 
              onChange={(e) => setCurrentPage(1)}
              style={{ marginLeft: '16px', padding: '6px 8px', border: '1px solid #d1d5db', borderRadius: '4px' }}
            >
              <option value={20}>20 Items/Page</option>
              <option value={50}>50 Items/Page</option>
              <option value={100}>100 Items/Page</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomeScreen
