import { useState, useEffect } from 'react';
import { 
  Download, 
  Eye, 
  FileText, 
  Loader2, 
  Image, 
  X, 
  Settings, 
  Calendar, 
  Users,
  ChevronRight,
  Star,
  Zap,
  Shield,
  BarChart3,
  FileText as PdfIcon
} from 'lucide-react';

export default function FastReportViewer() {
  const [loading, setLoading] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [selectedReport, setSelectedReport] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [recentReports, setRecentReports] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState('');

  const [parameters, setParameters] = useState({
    startDate: '',
    endDate: '',
    department: ''
  });

  const API_BASE_URL = 'https://localhost:7061/api';

  // Updated reports to match your API format
  const availableReports = [
    { id: 'employee-list', name: 'Employee List', apiName: 'Employee List', icon: Users, category: 'HR', featured: true },
    { id: 'sales', name: 'Sales Report', apiName: 'Sales', icon: BarChart3, category: 'Sales', featured: true },
    { id: 'inventory-status', name: 'Inventory Status', apiName: 'Inventory Status', icon: Settings, category: 'Operations' },
    { id: 'financial-summary', name: 'Financial Summary', apiName: 'Financial Summary', icon: Calendar, category: 'Finance', featured: true },
    { id: 'performance-metrics', name: 'Performance Metrics', apiName: 'Performance Metrics', icon: Zap, category: 'Analytics' },
    { id: 'compliance-report', name: 'Compliance Report', apiName: 'Compliance Report', icon: Shield, category: 'Legal' }
  ];

  // Filter reports based on search and active tab
  const filteredReports = availableReports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'featured' && report.featured) || 
                      report.category.toLowerCase() === activeTab;
    
    return matchesSearch && matchesTab;
  });

  // Group reports by category
  const reportsByCategory = filteredReports.reduce((acc, report) => {
    if (!acc[report.category]) acc[report.category] = [];
    acc[report.category].push(report);
    return acc;
  }, {});

  // Get unique categories for tabs
  const categories = ['all', 'featured', ...new Set(availableReports.map(r => r.category.toLowerCase()))];

  // Add to recent reports when previewing
  useEffect(() => {
    if ((previewHtml || pdfUrl) && selectedReport) {
      const report = availableReports.find(r => r.id === selectedReport);
      if (report) {
        setRecentReports(prev => {
          const filtered = prev.filter(r => r.id !== selectedReport);
          return [report, ...filtered].slice(0, 5);
        });
      }
    }
  }, [previewHtml, pdfUrl, selectedReport]);

  // Clean up PDF URL when component unmounts
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const getApiReportName = (reportId) => {
    const report = availableReports.find(r => r.id === reportId);
    return report ? report.apiName : reportId;
  };

  const handleApiCall = async (endpoint, options = {}) => {
    if (!selectedReport) {
      throw new Error('Please select a report first');
    }

    const apiReportName = getApiReportName(selectedReport);
    
    try {
      const queryParams = new URLSearchParams({
        reportName: apiReportName,
        ...(parameters.startDate && { startDate: parameters.startDate }),
        ...(parameters.endDate && { endDate: parameters.endDate }),
        ...(parameters.department && { department: parameters.department })
      });

      const url = `${API_BASE_URL}${endpoint}?${queryParams}`;
      console.log('API Call:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          ...options.headers,
        },
        mode: 'cors',
        credentials: 'include'
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorText = await response.text();
          if (errorText) errorMessage += ` - ${errorText}`;
        } catch (e) {
          // Ignore if we can't read error text
        }
        throw new Error(errorMessage);
      }

      return response;
    } catch (error) {
      console.error('API Call Failed:', error);
      if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to server. Please check if the API is running and CORS is configured.');
      }
      throw error;
    }
  };

  const handlePreview = async () => {
    setError('');
    setPreviewLoading(true);
    try {
      const response = await handleApiCall('/Reports/generate-html');
      
      // Check content type to handle different responses
      const contentType = response.headers.get('content-type');
      console.log('Content-Type:', contentType);
      
      if (contentType && contentType.includes('application/json')) {
        const data = await response.json();
        console.log('JSON Response:', data);
        throw new Error('Unexpected JSON response. Expected HTML content.');
      }
      
      const html = await response.text();
      console.log('HTML Preview received, length:', html.length);
      
      if (!html || html.trim().length === 0) {
        throw new Error('Received empty response from server');
      }
      
      setPreviewHtml(html);
      setPdfUrl('');
    } catch (error) {
      console.error('Preview Error:', error);
      setError(`Preview failed: ${error.message}`);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleGenerateHtml = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await handleApiCall('/Reports/generate-html');
      const blob = await response.blob();
      
      // Check if blob is valid
      if (blob.size === 0) {
        throw new Error('Received empty file from server');
      }
      
      downloadFile(blob, `${selectedReport}.html`);
    } catch (error) {
      console.error('Error:', error);
      setError(`HTML Export failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await handleApiCall('/Reports/generate-image');
      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Received empty image from server');
      }
      
      downloadFile(blob, `${selectedReport}.png`);
    } catch (error) {
      console.error('Error:', error);
      setError(`Image Export failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePdf = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await handleApiCall('/FastReportToPDF/pdf-physical');
      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Received empty PDF from server');
      }
      
      downloadFile(blob, `${selectedReport}.pdf`);
    } catch (error) {
      console.error('Error:', error);
      setError(`PDF Export failed: ${error.message}`);
    } finally {
      setLoading(false);
      setShowExportMenu(false);
    }
  };

  const handlePreviewPdf = async () => {
    setError('');
    setPdfLoading(true);
    try {
      const response = await handleApiCall('/FastReportToPDF/pdf-physical');
      const blob = await response.blob();
      
      if (blob.size === 0) {
        throw new Error('Received empty PDF from server');
      }
      
      // Create object URL for PDF preview
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      setPreviewHtml('');
    } catch (error) {
      console.error('Error:', error);
      setError(`PDF Preview failed: ${error.message}`);
    } finally {
      setPdfLoading(false);
    }
  };

  const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const clearPreview = () => {
    setPreviewHtml('');
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl('');
    }
    setError('');
  };

  const quickSelectReport = (reportId) => {
    setSelectedReport(reportId);
    setPreviewHtml('');
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl('');
    }
    setError('');
  };

  // Test the specific API endpoint
  const testApiEndpoint = async () => {
    if (!selectedReport) {
      setError('Please select a report first');
      return;
    }

    const apiReportName = getApiReportName(selectedReport);
    const testUrl = `${API_BASE_URL}/Reports/generate-html?reportName=${encodeURIComponent(apiReportName)}`;
    
    console.log('Testing URL:', testUrl);
    
    try {
      const response = await fetch(testUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'include'
      });
      
      console.log('Test Response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (response.ok) {
        const content = await response.text();
        setError(`✅ API Test Successful! Response length: ${content.length} characters`);
      } else {
        const errorText = await response.text();
        setError(`❌ API Test Failed: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Test Failed:', error);
      setError(`❌ API Test Failed: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header with Breadcrumb */}
        <div className="flex items-center text-sm text-gray-600">
          <span className="hover:text-blue-600 cursor-pointer">Dashboard</span>
          <ChevronRight className="w-1" />
          <span className="font-semibold text-blue-600">Reports</span>
        </div>

        {/* Error Display */}
        {error && (
          <div className={`mb-4 border rounded-xl p-4 ${
            error.includes('✅') 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  error.includes('✅') ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span className={`font-medium ${
                  error.includes('✅') ? 'text-green-800' : 'text-red-800'
                }`}>{error}</span>
              </div>
              <button
                onClick={() => setError('')}
                className={`${
                  error.includes('✅') ? 'text-green-500' : 'text-red-500'
                } hover:opacity-70`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-6 border border-gray-100">
          {/* Enhanced Header with Status Bar */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 lg:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12"></div>
            
            <div className="relative">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-center gap-4 text-white">
                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30">
                    <FileText className="w-8 h-8 lg:w-10 lg:h-10" />
                  </div>
                  <div>
                    <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                      FastReport Viewer
                    </h1>
                    <p className="text-blue-100 text-sm lg:text-base">Professional Reporting Solution</p>
                  </div>
                </div>
                
                {/* Enhanced Stats Bar */}
                <div className="flex gap-6 text-white/90">
                  <div className="text-center">
                    <div className="text-2xl font-bold bg-white/20 rounded-lg px-3 py-1 backdrop-blur-sm">
                      {availableReports.length}
                    </div>
                    <div className="text-xs mt-1 opacity-90">Reports</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold bg-white/20 rounded-lg px-3 py-1 backdrop-blur-sm">
                      {recentReports.length}
                    </div>
                    <div className="text-xs mt-1 opacity-90">Recent</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold bg-white/20 rounded-lg px-3 py-1 backdrop-blur-sm">
                      {availableReports.filter(r => r.featured).length}
                    </div>
                    <div className="text-xs mt-1 opacity-90">Featured</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 lg:p-8">
            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Report Selection */}
              <div className="lg:col-span-1 space-y-6">
                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search reports..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white shadow-sm"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>

                {/* Category Tabs */}
                <div className="flex overflow-x-auto pb-2 scrollbar-hide">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => setActiveTab(category)}
                      className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        activeTab === category
                          ? 'bg-blue-100 text-blue-700 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      {category === 'featured' ? (
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4" />
                          Featured
                        </span>
                      ) : (
                        category.charAt(0).toUpperCase() + category.slice(1)
                      )}
                    </button>
                  ))}
                </div>

                {/* Report Selection */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-semibold text-gray-700">
                      Available Reports
                    </label>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {filteredReports.length} found
                    </span>
                  </div>
                  <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {Object.entries(reportsByCategory).map(([category, reports]) => (
                      <div key={category} className="mb-4">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          {category}
                        </h4>
                        <div className="space-y-2">
                          {reports.map((report) => {
                            const IconComponent = report.icon;
                            return (
                              <button
                                key={report.id}
                                onClick={() => quickSelectReport(report.id)}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all group ${
                                  selectedReport === report.id
                                    ? 'bg-blue-50 border-blue-200 shadow-sm ring-2 ring-blue-500/20'
                                    : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'
                                }`}
                              >
                                <div className={`p-2 rounded-lg transition-all ${
                                  selectedReport === report.id 
                                    ? 'bg-blue-100 text-blue-600 shadow-sm' 
                                    : 'bg-gray-100 text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600'
                                }`}>
                                  <IconComponent className="w-4 h-4" />
                                </div>
                                <div className="flex-1 text-left">
                                  <div className="font-medium text-gray-700 flex items-center gap-2">
                                    {report.name}
                                    {report.featured && <Star className="w-3 h-3 text-yellow-500 fill-current" />}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">API: {report.apiName}</div>
                                </div>
                                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${
                                  selectedReport === report.id ? 'translate-x-0 text-blue-500' : 'group-hover:translate-x-1'
                                }`} />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Debug Section */}
                <div className="border-t pt-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    Connection Tools
                  </h3>
                  <div className="space-y-2">
                    <button
                      onClick={testApiEndpoint}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-50 to-white border border-purple-200 hover:border-purple-300 transition-all group"
                    >
                      <Settings className="w-4 h-4 text-purple-500" />
                      <span className="font-medium text-purple-600 text-sm">Test API Connection</span>
                    </button>
                    {selectedReport && (
                      <div className="text-xs text-gray-600 p-2 bg-gray-50 rounded-lg">
                        <div>Selected: {selectedReport}</div>
                        <div>API Name: "{getApiReportName(selectedReport)}"</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Reports */}
                {recentReports.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Recently Viewed
                    </h3>
                    <div className="space-y-2">
                      {recentReports.map((report) => {
                        const IconComponent = report.icon;
                        return (
                          <button
                            key={report.id}
                            onClick={() => quickSelectReport(report.id)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-white border border-gray-200 hover:border-green-300 transition-all group"
                          >
                            <IconComponent className="w-4 h-4 text-gray-500 group-hover:text-green-600" />
                            <span className="font-medium text-gray-600 text-sm group-hover:text-green-700">{report.name}</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full"></div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Parameters & Actions */}
              <div className="lg:col-span-2 space-y-6">
                {/* Selected Report Info */}
                {selectedReport && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          {(() => {
                            const IconComponent = availableReports.find(r => r.id === selectedReport)?.icon || FileText;
                            return <IconComponent className="w-5 h-5 text-blue-600" />;
                          })()}
                        </div>
                        <div>
                          <h3 className="font-semibold text-blue-900">
                            {availableReports.find(r => r.id === selectedReport)?.name}
                          </h3>
                          <p className="text-blue-700 text-sm">
                            API Name: "{getApiReportName(selectedReport)}"
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm text-green-600 font-medium">Ready</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Enhanced Parameters */}
                <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Report Parameters
                    </h3>
                    <button 
                      onClick={() => setParameters({ startDate: '', endDate: '', department: '' })}
                      className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={parameters.startDate}
                        onChange={(e) =>
                          setParameters({ ...parameters, startDate: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={parameters.endDate}
                        onChange={(e) =>
                          setParameters({ ...parameters, endDate: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-2">
                        Department
                      </label>
                      <select
                        value={parameters.department}
                        onChange={(e) =>
                          setParameters({ ...parameters, department: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white shadow-sm"
                      >
                        <option value="">All Departments</option>
                        <option value="sales">Sales</option>
                        <option value="marketing">Marketing</option>
                        <option value="engineering">Engineering</option>
                        <option value="hr">Human Resources</option>
                        <option value="finance">Finance</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Enhanced Action Buttons */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <button
                    onClick={handlePreview}
                    disabled={previewLoading || !selectedReport}
                    className="flex flex-col items-center gap-2 p-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 group"
                  >
                    {previewLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <Eye className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    )}
                    <span className="font-semibold text-sm">HTML Preview</span>
                  </button>

                  <button
                    onClick={handlePreviewPdf}
                    disabled={pdfLoading || !selectedReport}
                    className="flex flex-col items-center gap-2 p-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 group"
                  >
                    {pdfLoading ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <PdfIcon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    )}
                    <span className="font-semibold text-sm">PDF Preview</span>
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setShowExportMenu(!showExportMenu)}
                      disabled={loading || !selectedReport}
                      className="flex flex-col items-center gap-2 p-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 group w-full"
                    >
                      {loading ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : (
                        <Download className="w-6 h-6 group-hover:scale-110 transition-transform" />
                      )}
                      <span className="font-semibold text-sm">Export</span>
                    </button>
                    
                    {showExportMenu && (
                      <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 z-10 overflow-hidden">
                        <button
                          onClick={handleGenerateHtml}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3"
                        >
                          <FileText className="w-4 h-4 text-green-600" />
                          <span>Export as HTML</span>
                        </button>
                        <button
                          onClick={handleGenerateImage}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 border-t border-gray-100"
                        >
                          <Image className="w-4 h-4 text-purple-600" />
                          <span>Export as Image</span>
                        </button>
                        <button
                          onClick={handleGeneratePdf}
                          className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors flex items-center gap-3 border-t border-gray-100"
                        >
                          <PdfIcon className="w-4 h-4 text-red-600" />
                          <span>Export as PDF</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={clearPreview}
                    disabled={!previewHtml && !pdfUrl}
                    className="flex flex-col items-center gap-2 p-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl hover:from-gray-700 hover:to-gray-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl active:scale-95 group"
                  >
                    <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-sm">Clear</span>
                  </button>

                  <button className="flex flex-col items-center gap-2 p-4 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all shadow-lg hover:shadow-xl active:scale-95 group">
                    <Zap className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-sm">Schedule</span>
                  </button>
                </div>

                {/* Enhanced Info Box */}
                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <span className="text-yellow-600 text-sm">💡</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-yellow-800 text-sm mb-1">
                        API Information
                      </h4>
                      <p className="text-yellow-700 text-xs leading-relaxed">
                        Using endpoints: /Reports/generate-html and /FastReportToPDF/pdf
                        <br />
                        Report names are sent with spaces (e.g., "Sales Report")
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Preview Area */}
        {(previewHtml || pdfUrl) && (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-gray-100 to-gray-200 px-6 py-4 border-b flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-gray-800">
                  Report Preview
                </h2>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {availableReports.find(r => r.id === selectedReport)?.name}
                </span>
                {pdfUrl && (
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    PDF Format
                  </span>
                )}
                {previewHtml && (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    HTML Format
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Ready to export</span>
                <button
                  onClick={clearPreview}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-6">
              {previewHtml && (
                <div
                  className="border-2 border-dashed border-gray-300 rounded-xl overflow-auto bg-white min-h-[500px] shadow-inner"
                  style={{ maxHeight: '700px' }}
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
              {pdfUrl && (
                <div className="border-2 border-dashed border-gray-300 rounded-xl overflow-auto bg-white min-h-[500px] shadow-inner">
                  <iframe
                    src={pdfUrl}
                    className="w-full h-[600px]"
                    title="PDF Preview"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}