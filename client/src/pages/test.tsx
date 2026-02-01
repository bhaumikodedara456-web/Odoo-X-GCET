import * as React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { userApi, rentalOrderApi, invoiceApi, paymentApi, pickupsReturnsApi, reportApi } from "@/services/api";

export default function TestPage() {
  const [testResults, setTestResults] = React.useState<Record<string, any>>({});
  const [loading, setLoading] = React.useState(false);

  const runTests = async () => {
    setLoading(true);
    setTestResults({});
    
    try {
      // Test getting all rental orders
      const rentalOrders = await rentalOrderApi.getAllRentalOrders();
      setTestResults(prev => ({
        ...prev,
        rentalOrders: { count: rentalOrders.length, success: true }
      }));

      // Test getting all invoices
      const invoices = await invoiceApi.getAllInvoices();
      setTestResults(prev => ({
        ...prev,
        invoices: { count: invoices.length, success: true }
      }));

      // Test getting all payments
      const payments = await paymentApi.getAllPayments();
      setTestResults(prev => ({
        ...prev,
        payments: { count: payments.length, success: true }
      }));

      // Test getting all pickups/returns
      const pickupsReturns = await pickupsReturnsApi.getAllPickupsReturns();
      setTestResults(prev => ({
        ...prev,
        pickupsReturns: { count: pickupsReturns.length, success: true }
      }));

      // Test getting all reports
      const reports = await reportApi.getAllReports();
      setTestResults(prev => ({
        ...prev,
        reports: { count: reports.length, success: true }
      }));

      // Add a test report
      const newReport = await reportApi.createReport({
        reportType: "Test Report",
        generatedBy: 1
      });
      setTestResults(prev => ({
        ...prev,
        createReport: { id: newReport.id, success: true }
      }));

    } catch (error) {
      console.error("Test error:", error);
      setTestResults({ error: error instanceof Error ? error.message : String(error) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Database Test Page</h1>
          <p className="text-gray-600 mt-2">Testing all database tables and API endpoints</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Rental Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.rentalOrders?.count || 0}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.invoices?.count || 0}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payments</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.payments?.count || 0}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pickups/Returns</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.pickupsReturns?.count || 0}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.reports?.count || 0}</p>
              <p className="text-sm text-gray-500">Total Records</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Create Test</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{testResults.createReport ? '✅' : '...'}</p>
              <p className="text-sm text-gray-500">Report Creation</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-4 mb-8">
          <Button onClick={runTests} disabled={loading}>
            {loading ? 'Running Tests...' : 'Run Database Tests'}
          </Button>
          <Link to="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>

        {testResults.error && (
          <Card className="bg-red-50 border-red-200">
            <CardContent className="p-4">
              <p className="text-red-700 font-medium">Error: {testResults.error}</p>
            </CardContent>
          </Card>
        )}

        <div className="bg-white rounded-lg p-6 shadow">
          <h2 className="text-xl font-semibold mb-4">Database Tables Status</h2>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.rentalOrders?.success ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Rental Orders Table - {testResults.rentalOrders?.success ? 'Connected' : 'Not Tested'}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.invoices?.success ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Invoices Table - {testResults.invoices?.success ? 'Connected' : 'Not Tested'}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.payments?.success ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Payments Table - {testResults.payments?.success ? 'Connected' : 'Not Tested'}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.pickupsReturns?.success ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Pickups/Returns Table - {testResults.pickupsReturns?.success ? 'Connected' : 'Not Tested'}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.reports?.success ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Reports Table - {testResults.reports?.success ? 'Connected' : 'Not Tested'}</span>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${testResults.createReport ? 'bg-green-500' : 'bg-gray-300'}`}></span>
              <span>Write Operations - {testResults.createReport ? 'Working' : 'Not Tested'}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}