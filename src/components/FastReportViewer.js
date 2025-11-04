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
  BarChart3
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

  const [parameters, setParameters] = useState({
    startDate: '',
    endDate: '',
    department: ''
  });

  const API_BASE_URL = 'https://localhost:7061/api/Reports';

  const availableReports = [
    { id: 'employee-list', name: 'Employee List', icon: Users, category: 'HR', featured: true },
    { id: 'sales', name: 'Sales Report', icon: BarChart3, category: 'Sales', featured: true },
    { id: 'inventory-status', name: 'Inventory Status', icon: Settings, category: 'Operations' },
    { id: 'financial-summary', name: 'Financial Summary', icon: Calendar, category: 'Finance', featured: true },
    { id: 'performance-metrics', name: 'Performance Metrics', icon: Zap, category: 'Analytics' },
    { id: 'compliance-report', name: 'Compliance Report', icon: Shield, category: 'Legal' }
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
    if (previewHtml && selectedReport) {
      const report = availableReports.find(r => r.id === selectedReport);
      if (report) {
        setRecentReports(prev => {
          const filtered = prev.filter(r => r.id !== selectedReport);
          return [report, ...filtered].slice(0, 5);
        });
      }
    }
  }, [previewHtml, selectedReport]);

  const handlePreview = async () => {
    if (!selectedReport) {
      alert('Please select a report');
      return;
    }

    setPreviewLoading(true);
    try {
      const queryParams = new URLSearchParams({
        reportName: selectedReport,
        ...(parameters.startDate && { startDate: parameters.startDate }),
        ...(parameters.endDate && { endDate: parameters.endDate }),
        ...(parameters.department && { department: parameters.department })
      });

      const response = await fetch(
        `${API_BASE_URL}/preview?${queryParams}`,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to preview report: ${response.statusText}`);
      }

      const html = await response.text();
      setPreviewHtml(html);
    } catch (error) {
      console.error('Error:', error);
      alert(`Failed to preview report: ${error.message}`);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleGenerateHtml = async () => {
    if (!selectedReport) {
      alert('Please select a report');
      return;
    }

    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        reportName: selectedReport,
        ...(parameters.startDate && { startDate: parameters.startDate }),
        ...(parameters.endDate && { endDate: parameters.endDate }),
        ...(parameters.department && { department: parameters.department })
      });

      const response = await fetch(
        `${API_BASE_URL}/generate-html?${queryParams}`
      );

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const blob = await response.blob();
      downloadFile(blob, `${selectedReport}.html`);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate HTML report');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!selectedReport) {
      alert('Please select a report');
      return;
    }

    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        reportName: selectedReport,
        ...(parameters.startDate && { startDate: parameters.startDate }),
        ...(parameters.endDate && { endDate: parameters.endDate }),
        ...(parameters.department && { department: parameters.department })
      });

      const response = await fetch(
        `${API_BASE_URL}/generate-image?${queryParams}`
      );

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const blob = await response.blob();
      downloadFile(blob, `${selectedReport}.png`);
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate image');
    } finally {
      setLoading(false);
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
  };

  const quickSelectReport = (reportId) => {
    setSelectedReport(reportId);
    setPreviewHtml('');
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
                                  <div className="text-xs text-gray-500 mt-1">{report.category}</div>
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
                          <p className="text-blue-700 text-sm">Configure parameters and generate report</p>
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
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                    <span className="font-semibold text-sm">Preview</span>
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
                      </div>
                    )}
                  </div>

                  <button
                    onClick={clearPreview}
                    disabled={!previewHtml}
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
                        Free Version Information
                      </h4>
                      <p className="text-yellow-700 text-xs leading-relaxed">
                        This version supports HTML, PNG, JPEG, GIF, BMP, TIFF, and EMF exports. 
                        PDF export and advanced features require a paid plugin or commercial version.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Preview Area */}
        {previewHtml && (
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-gray-100 to-gray-200 px-6 py-4 border-b flex justify-between items-center">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-gray-800">
                  Report Preview
                </h2>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {availableReports.find(r => r.id === selectedReport)?.name}
                </span>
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
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl overflow-auto bg-white min-h-[500px] shadow-inner"
                style={{ maxHeight: '700px' }}
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}