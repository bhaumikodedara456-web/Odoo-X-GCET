import * as React from "react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  FileText, 
  Download, 
  BarChart3, 
  PieChart, 
  Calendar,
  Filter,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Report {
  id: number;
  reportType?: string;
  generatedBy?: number;
  createdAt?: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  
  const reportTypes = [
    "Rental Summary",
    "Revenue Report",
    "Customer Activity",
    "Product Performance",
    "Financial Statement"
  ];

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      // Simulate loading reports
      const mockReports: Report[] = [
        { id: 1, reportType: "Rental Summary", generatedBy: 1, createdAt: "2024-01-15T10:30:00Z" },
        { id: 2, reportType: "Revenue Report", generatedBy: 1, createdAt: "2024-01-14T14:20:00Z" },
        { id: 3, reportType: "Customer Activity", generatedBy: 2, createdAt: "2024-01-13T09:15:00Z" },
        { id: 4, reportType: "Product Performance", generatedBy: 1, createdAt: "2024-01-12T16:45:00Z" },
      ];
      setReports(mockReports);
      setLoading(false);
    } catch (error) {
      console.error("Error loading reports:", error);
      setLoading(false);
    }
  };

  const generateReport = async (type: string) => {
    try {
      // Simulate report generation
      const newReport: Report = {
        id: Date.now(),
        reportType: type,
        generatedBy: 1,
        createdAt: new Date().toISOString()
      };
      
      setReports([newReport, ...reports]);
      alert(`${type} generated successfully!`);
    } catch (error) {
      console.error("Error generating report:", error);
      alert("Failed to generate report!");
    }
  };

  const downloadReport = (report: Report) => {
    // Simulate report download
    alert(`Downloading ${report.reportType} report...`);
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.reportType?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || report.reportType === filterType;
    return matchesSearch && matchesFilter;
  });

  const getReportIcon = (type: string | undefined) => {
    switch (type) {
      case "Rental Summary": return <BarChart3 className="w-5 h-5 text-blue-600" />;
      case "Revenue Report": return <PieChart className="w-5 h-5 text-green-600" />;
      case "Customer Activity": return <FileText className="w-5 h-5 text-purple-600" />;
      case "Product Performance": return <BarChart3 className="w-5 h-5 text-orange-600" />;
      case "Financial Statement": return <FileText className="w-5 h-5 text-red-600" />;
      default: return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-2">Generate and manage business reports</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {reportTypes.map(type => (
            <Card key={type} className="hover:shadow-lg transition-shadow cursor-pointer" 
                  onClick={() => generateReport(type)}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{type}</CardTitle>
                  {getReportIcon(type)}
                </div>
                <CardDescription>
                  Click to generate this report
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="w-full sm:w-48">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {reportTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          {filteredReports.map(report => (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getReportIcon(report.reportType)}
                    <div>
                      <CardTitle className="text-lg">{report.reportType}</CardTitle>
                      <CardDescription>
                        Generated on {new Date(report.createdAt || '').toLocaleDateString()}
                      </CardDescription>
                    </div>
                  </div>
                  <Button 
                    onClick={() => downloadReport(report)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>

        {filteredReports.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
              <p className="text-gray-500 mb-4">Generate your first report to get started.</p>
              <div className="flex flex-wrap justify-center gap-2">
                {reportTypes.map(type => (
                  <Button 
                    key={type} 
                    onClick={() => generateReport(type)}
                    variant="outline"
                    className="mb-2"
                  >
                    {type}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 flex justify-center">
          <Link to="/">
            <Button variant="outline">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}